import { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { z } from "zod";

import { anakin } from "../modules/anakin/anakin.client";
import { crawlDocumentationSite } from "../modules/anakin/anakin.crawl";

type BatchJobRecord = {
  id: string;
  jobIds: string[];
  urls: string[];
  createdAt: string;
};

const batchJobs = new Map<string, BatchJobRecord>();
const domainConfigs = new Map<string, unknown>();

const scrapeSyncSchema = z.object({
  url: z.string().url(),
  generateJson: z.boolean().optional(),
});

const createJobSchema = z.object({
  url: z.string().url(),
});

const createBatchJobSchema = z.object({
  urls: z.array(z.string().url()).min(1).max(10),
});

const domainSchema = z.object({
  domain: z.string().min(1),
});

const idSchema = z.object({
  id: z.string().min(1),
});

const createDomainConfigSchema = z.object({
  domain: z.string().min(1),
  config: z.unknown(),
});

const updateDomainConfigSchema = z.object({
  config: z.unknown(),
});

function extractJobId(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const queue: unknown[] = [payload];
  const seen = new Set<unknown>();

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current || typeof current !== "object" || seen.has(current)) {
      continue;
    }

    seen.add(current);

    const obj = current as Record<string, unknown>;

    if (typeof obj.jobId === "string") {
      return obj.jobId;
    }

    if (typeof obj.job_id === "string") {
      return obj.job_id;
    }

    if (typeof obj.id === "string" && obj.id.startsWith("job_")) {
      return obj.id;
    }

    for (const value of Object.values(obj)) {
      if (value && typeof value === "object") {
        queue.push(value);
      }
    }
  }

  return null;
}

export default async function toolExecutionRoute(app: FastifyInstance) {
  app.post("/ScrapeSync", async (req) => {
    const body = scrapeSyncSchema.parse(req.body);

    const pages = await crawlDocumentationSite(body.url, {
      maxPages: 1,
      pollIntervalMs: 1000,
      maxPollAttempts: 30,
    });

    return {
      success: true,
      url: body.url,
      generateJson: body.generateJson ?? false,
      count: pages.length,
      results: pages,
    };
  });

  app.post("/CreateJob", async (req, reply) => {
    const body = createJobSchema.parse(req.body);

    const submit = await anakin.post("/crawl", {
      url: body.url,
      maxPages: 50,
      includePatterns: ["/docs/*", "/guide/*", "/api/*", "/reference/*"],
      excludePatterns: ["/blog/*", "/changelog/*", "/pricing/*"],
      useBrowser: false,
    });

    const jobId = extractJobId(submit.data);

    if (!jobId) {
      return reply.status(502).send({
        success: false,
        message: "Anakin did not return a crawl job ID",
        payload: submit.data,
      });
    }

    return {
      success: true,
      jobId,
      url: body.url,
      submit: submit.data,
    };
  });

  app.get("/GetJob/:id", async (req) => {
    const params = idSchema.parse(req.params);

    const result = await anakin.get(`/crawl/${params.id}`);

    return {
      success: true,
      jobId: params.id,
      data: result.data,
    };
  });

  app.post("/CreateBatchJob", async (req, reply) => {
    const body = createBatchJobSchema.parse(req.body);

    const submitResponses = await Promise.all(
      body.urls.map((url) =>
        anakin.post("/crawl", {
          url,
          maxPages: 50,
          includePatterns: ["/docs/*", "/guide/*", "/api/*", "/reference/*"],
          excludePatterns: ["/blog/*", "/changelog/*", "/pricing/*"],
          useBrowser: false,
        }),
      ),
    );

    const jobIds = submitResponses
      .map((response) => extractJobId(response.data))
      .filter((id): id is string => Boolean(id));

    if (jobIds.length === 0) {
      return reply.status(502).send({
        success: false,
        message: "Anakin did not return job IDs for batch submission",
      });
    }

    const batchId = `batch_${randomUUID()}`;
    batchJobs.set(batchId, {
      id: batchId,
      jobIds,
      urls: body.urls,
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      id: batchId,
      jobIds,
      count: jobIds.length,
    };
  });

  app.get("/GetBatchJob/:id", async (req, reply) => {
    const params = idSchema.parse(req.params);
    const batch = batchJobs.get(params.id);

    if (!batch) {
      return reply.status(404).send({
        success: false,
        message: `Batch job not found: ${params.id}`,
      });
    }

    const results = await Promise.all(
      batch.jobIds.map(async (jobId) => {
        try {
          const data = await anakin.get(`/crawl/${jobId}`);
          return { jobId, success: true, data: data.data };
        } catch (error) {
          return {
            jobId,
            success: false,
            error: error instanceof Error ? error.message : String(error),
          };
        }
      }),
    );

    return {
      success: true,
      id: batch.id,
      createdAt: batch.createdAt,
      urls: batch.urls,
      results,
    };
  });

  app.get("/domain-configs", async () => {
    return {
      success: true,
      configs: Array.from(domainConfigs.entries()).map(([domain, config]) => ({
        domain,
        config,
      })),
    };
  });

  app.post("/domain-configs", async (req) => {
    const body = createDomainConfigSchema.parse(req.body);
    domainConfigs.set(body.domain, body.config);

    return {
      success: true,
      domain: body.domain,
      config: body.config,
    };
  });

  app.get("/domain-configs/:domain", async (req, reply) => {
    const params = domainSchema.parse(req.params);
    const config = domainConfigs.get(params.domain);

    if (!config) {
      return reply.status(404).send({
        success: false,
        message: `Domain config not found: ${params.domain}`,
      });
    }

    return {
      success: true,
      domain: params.domain,
      config,
    };
  });

  app.put("/domain-configs/:domain", async (req, reply) => {
    const params = domainSchema.parse(req.params);
    const body = updateDomainConfigSchema.parse(req.body);

    if (!domainConfigs.has(params.domain)) {
      return reply.status(404).send({
        success: false,
        message: `Domain config not found: ${params.domain}`,
      });
    }

    domainConfigs.set(params.domain, body.config);

    return {
      success: true,
      domain: params.domain,
      config: body.config,
    };
  });

  app.delete("/domain-configs/:domain", async (req, reply) => {
    const params = domainSchema.parse(req.params);
    const existed = domainConfigs.delete(params.domain);

    if (!existed) {
      return reply.status(404).send({
        success: false,
        message: `Domain config not found: ${params.domain}`,
      });
    }

    return {
      success: true,
      domain: params.domain,
      deleted: true,
    };
  });
}
