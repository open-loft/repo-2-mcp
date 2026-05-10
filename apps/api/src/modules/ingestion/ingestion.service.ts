import pLimit from "p-limit";

import { env } from "../../config/env";
import { logger } from "../../config/logger";
import { ScrapedFile } from "../scraper/scrape-repository";
import { crawlDocumentationSite } from "../anakin/anakin.crawl";
import { discoverDocsUrls } from "../anakin/anakin.map";
import {
  DocumentationDiscovery,
  discoverDocumentationUrls,
} from "../github/documentation-discovery";
import {
  chunkDocuments,
  normalizeCrawledPages,
} from "../normalizer/ingestion-normalize";
import { prioritizeUrls } from "../crawler/crawl-prioritizer";
import { ProgressEmitter } from "../streaming/progress-emitter";

import { IngestionChunk, RawDocument } from "../../types/ingestion.types";

export interface DocumentationIngestionResult {
  discovery: DocumentationDiscovery;
  mappedUrls: string[];
  documents: RawDocument[];
  chunks: IngestionChunk[];
  crawledPages: number;
  errors: string[];
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values));
}

function sanitizeError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "unknown-error";
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

function canUseAnakinIngestion(): boolean {
  return Boolean(env.ANAKIN_API_KEY);
}

export async function ingestRepositoryDocumentation(
  repoUrl: string,
  files: ScrapedFile[],
  progressEmitter?: ProgressEmitter,
): Promise<DocumentationIngestionResult> {
  const discovery = await discoverDocumentationUrls(repoUrl, files);

  const emptyResult: DocumentationIngestionResult = {
    discovery,
    mappedUrls: [],
    documents: [],
    chunks: [],
    crawledPages: 0,
    errors: [],
  };

  if (!canUseAnakinIngestion()) {
    logger.info(
      { repoUrl },
      "Skipping Anakin ingestion because ANAKIN_API_KEY is missing",
    );

    return emptyResult;
  }

  const seedUrls = unique(
    [...discovery.docs, ...discovery.apiReferences, ...discovery.guides].filter(
      isHttpUrl,
    ),
  ).slice(0, 20);

  if (seedUrls.length === 0) {
    return emptyResult;
  }

  const errors: string[] = [];
  const limit = pLimit(4);

  const mapped = await Promise.all(
    seedUrls.map((url) =>
      limit(async () => {
        try {
          return await discoverDocsUrls(url);
        } catch (error) {
          errors.push(`map:${url}:${sanitizeError(error)}`);

          logger.debug({ error, url }, "Anakin map call failed");
          return [];
        }
      }),
    ),
  );

  const mappedUrls = unique(mapped.flat().filter(isHttpUrl)).slice(0, 40);

  // OPTIMIZATION: Prioritize crawl targets by value
  // This reduces crawl volume from 40+ URLs down to ~15 high-value URLs
  const allCandidateUrls = unique([...seedUrls, ...mappedUrls]);
  const crawlTargets = prioritizeUrls(allCandidateUrls, 15);

  logger.info(
    {
      totalCandidates: allCandidateUrls.length,
      selectedForCrawl: crawlTargets.length,
      reduction: Math.round(
        ((allCandidateUrls.length - crawlTargets.length) /
          allCandidateUrls.length) *
          100,
      ),
    },
    "Applied crawl prioritization",
  );

  const crawledByTarget = await Promise.all(
    crawlTargets.map((url) =>
      limit(async () => {
        try {
          return await crawlDocumentationSite(url);
        } catch (error) {
          errors.push(`crawl:${url}:${sanitizeError(error)}`);

          logger.debug({ error, url }, "Anakin crawl call failed");
          return [];
        }
      }),
    ),
  );

  const crawledPages = crawledByTarget.flat();
  const documents = normalizeCrawledPages(crawledPages);
  const chunks = chunkDocuments(documents);

  return {
    discovery,
    mappedUrls,
    documents,
    chunks,
    crawledPages: crawledPages.length,
    errors,
  };
}
