import { anakin } from "./anakin.client";

interface CrawlOptions {
  maxPages?: number;
  pollIntervalMs?: number;
  maxPollAttempts?: number;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getObjectEntries(payload: unknown): Array<[string, unknown]> {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  return Object.entries(payload as Record<string, unknown>);
}

function extractJobId(payload: unknown): string | null {
  const queue: unknown[] = [payload];
  const seen = new Set<unknown>();

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current || typeof current !== "object" || seen.has(current)) {
      continue;
    }

    seen.add(current);

    const value = current as Record<string, unknown>;

    if (typeof value.jobId === "string") {
      return value.jobId;
    }

    if (typeof value.job_id === "string") {
      return value.job_id;
    }

    if (typeof value.id === "string" && value.id.startsWith("job_")) {
      return value.id;
    }

    for (const [, nested] of getObjectEntries(value)) {
      if (nested && typeof nested === "object") {
        queue.push(nested);
      }
    }
  }

  return null;
}

function extractResults(payload: unknown): unknown[] {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const value = payload as Record<string, unknown>;

  if (Array.isArray(value.results)) {
    return value.results;
  }

  if (Array.isArray(value.pages)) {
    return value.pages;
  }

  if (value.data && typeof value.data === "object") {
    const data = value.data as Record<string, unknown>;

    if (Array.isArray(data.results)) {
      return data.results;
    }

    if (Array.isArray(data.pages)) {
      return data.pages;
    }
  }

  return [];
}

function extractStatus(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const value = payload as Record<string, unknown>;

  if (typeof value.status === "string") {
    return value.status.toLowerCase();
  }

  if (value.data && typeof value.data === "object") {
    const data = value.data as Record<string, unknown>;

    if (typeof data.status === "string") {
      return data.status.toLowerCase();
    }
  }

  return null;
}

function extractFailureReason(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const value = payload as Record<string, unknown>;
  const candidates = [value.error, value.message, value.detail, value.reason];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate;
    }
  }

  if (value.data && typeof value.data === "object") {
    return extractFailureReason(value.data);
  }

  return null;
}

function summarizePayload(payload: unknown): string {
  try {
    const text = JSON.stringify(payload);

    if (!text) {
      return "empty-response";
    }

    return text.length > 280 ? `${text.slice(0, 280)}...` : text;
  } catch {
    return "unserializable-response";
  }
}

export async function crawlDocumentationSite(
  url: string,
  options?: CrawlOptions,
): Promise<unknown[]> {
  const submit = await anakin.post("/crawl", {
    url,
    maxPages: options?.maxPages ?? 50,
    includePatterns: ["/docs/*", "/guide/*", "/api/*", "/reference/*"],
    excludePatterns: ["/blog/*", "/changelog/*", "/pricing/*"],
    useBrowser: false,
  });

  const immediateResults = extractResults(submit.data);

  if (immediateResults.length > 0) {
    return immediateResults;
  }

  const submitStatus = extractStatus(submit.data);

  if (submitStatus === "failed") {
    const reason = extractFailureReason(submit.data) ?? "Anakin crawl failed";
    throw new Error(reason);
  }

  const jobId = extractJobId(submit.data);

  if (!jobId) {
    const reason = extractFailureReason(submit.data);
    const preview = summarizePayload(submit.data);

    if (reason) {
      throw new Error(`Anakin crawl submit failed: ${reason}`);
    }

    throw new Error(
      `Anakin crawl submit did not return a job id (payload=${preview})`,
    );
  }

  const pollIntervalMs = options?.pollIntervalMs ?? 2_000;
  const maxPollAttempts = options?.maxPollAttempts ?? 50;

  for (let attempt = 0; attempt < maxPollAttempts; attempt += 1) {
    const result = await anakin.get(`/crawl/${jobId}`);
    const data = result.data as Record<string, unknown>;

    const status =
      typeof data.status === "string" ? data.status.toLowerCase() : undefined;

    if (status === "completed") {
      return extractResults(data);
    }

    if (status === "failed") {
      const reason =
        typeof data.error === "string"
          ? data.error
          : typeof data.message === "string"
            ? data.message
            : "Anakin crawl failed";

      throw new Error(reason);
    }

    if (!status) {
      const immediate = extractResults(data);

      if (immediate.length > 0) {
        return immediate;
      }
    }

    await sleep(pollIntervalMs);
  }

  throw new Error("Timed out waiting for Anakin crawl job completion");
}
