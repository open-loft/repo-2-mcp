import { logger } from "../../config/logger";
import {
  NormalizedChunk,
  PipelineResult,
  RepoChunkType,
} from "../../types/analysis.types";
import { IngestionChunk } from "../../types/ingestion.types";

import { retrieveRelevantChunks } from "../intelligence/retrieval";
import { ingestRepositoryDocumentation } from "../ingestion/ingestion.service";
import { normalizeRepositoryContent } from "../normalizer/normalize";
import { scrapeRepository } from "../scraper/scrape-repository";
import { runParallelIntelligenceStages } from "../intelligence/orchestration/parallel-stages";
import {
  ProgressEmitter,
  PROGRESS_EVENTS,
} from "../streaming/progress-emitter";

import { generateArchitecture } from "./stages/architecture";
import { extractEntities } from "./stages/entities";
import { generateMCP } from "./stages/mcp";
import { inferTools } from "./stages/tools";
import { understandRepository } from "./stages/understand";
import { extractWorkflows } from "./stages/workflows";

function mapIngestionTypeToRepoType(
  type: IngestionChunk["type"],
): RepoChunkType {
  if (type === "api") {
    return "api";
  }

  if (type === "route") {
    return "route";
  }

  if (type === "workflow") {
    return "workflow";
  }

  if (type === "example") {
    return "example";
  }

  if (type === "guide") {
    return "documentation";
  }

  return "code";
}

function mapIngestionChunks(chunks: IngestionChunk[]): NormalizedChunk[] {
  return chunks.map((chunk, index) => ({
    id: `ingested-${index}-${chunk.id}`,
    path: chunk.sourceUrl,
    type: mapIngestionTypeToRepoType(chunk.type),
    content: chunk.title
      ? `# ${chunk.title}\n\n${chunk.content}`
      : chunk.content,
  }));
}

export async function runAnalysisPipeline(
  repoUrl: string,
  progressEmitter?: ProgressEmitter,
): Promise<PipelineResult> {
  const progress = progressEmitter || new ProgressEmitter();

  try {
    progress.emit({ step: PROGRESS_EVENTS.START_DISCOVERY, status: "started" });

    const rawFiles = await scrapeRepository(repoUrl);
    const repoChunks = normalizeRepositoryContent(rawFiles);

    progress.emit({
      step: PROGRESS_EVENTS.DISCOVERY_COMPLETE,
      status: "completed",
    });
    progress.emit({ step: PROGRESS_EVENTS.START_CRAWL, status: "started" });

    const docIngestion = await ingestRepositoryDocumentation(
      repoUrl,
      rawFiles,
      progress,
    );
    const docChunks = mapIngestionChunks(docIngestion.chunks);

    progress.emit({
      step: PROGRESS_EVENTS.CRAWL_COMPLETE,
      status: "completed",
    });
    progress.emit({
      step: PROGRESS_EVENTS.START_NORMALIZATION,
      status: "started",
    });

    const chunks = [...repoChunks, ...docChunks];

    if (chunks.length === 0) {
      logger.warn(
        { repoUrl },
        "No repository chunks were produced from scraping",
      );
    }

    progress.emit({
      step: PROGRESS_EVENTS.NORMALIZATION_COMPLETE,
      status: "completed",
    });
    progress.emit({
      step: PROGRESS_EVENTS.START_PARALLEL_ANALYSIS,
      status: "started",
      progress: 50,
    });

    // Use new parallel pipeline for intelligence stages
    // This executes all stages (entities, tools, workflows, architecture, overview) in parallel
    const parallelResults = await runParallelIntelligenceStages(chunks);

    progress.emit({
      step: PROGRESS_EVENTS.ENTITIES_COMPLETE,
      status: "completed",
    });
    progress.emit({
      step: PROGRESS_EVENTS.TOOLS_COMPLETE,
      status: "completed",
    });
    progress.emit({
      step: PROGRESS_EVENTS.WORKFLOWS_COMPLETE,
      status: "completed",
    });
    progress.emit({
      step: PROGRESS_EVENTS.ARCHITECTURE_COMPLETE,
      status: "completed",
    });
    progress.emit({
      step: PROGRESS_EVENTS.OVERVIEW_COMPLETE,
      status: "completed",
    });
    progress.emit({
      step: PROGRESS_EVENTS.START_MCP_GENERATION,
      status: "started",
    });

    // Generate final MCP using the tools from parallel pipeline
    const mcp = await generateMCP(parallelResults.tools);

    progress.emit({ step: PROGRESS_EVENTS.MCP_COMPLETE, status: "completed" });
    progress.emit({
      step: PROGRESS_EVENTS.COMPLETE,
      status: "completed",
      progress: 100,
    });

    return {
      overview: parallelResults.overview,
      entities: parallelResults.entities,
      tools: parallelResults.tools,
      workflows: parallelResults.workflows,
      architecture: parallelResults.architecture,
      mcp,
      metadata: {
        scrapedFiles: rawFiles.length,
        chunkCount: chunks.length,
        repositoryChunkCount: repoChunks.length,
        documentationChunkCount: docChunks.length,
        discoveredDocumentationUrls:
          docIngestion.discovery.docs.length +
          docIngestion.discovery.apiReferences.length +
          docIngestion.discovery.guides.length,
        mappedDocumentationUrls: docIngestion.mappedUrls.length,
        crawledDocumentationPages: docIngestion.crawledPages,
        ingestionErrors: docIngestion.errors,
        // New metadata from parallel pipeline
        parallelStageMetadata: parallelResults.metadata,
      },
    };
  } catch (error) {
    progress.emit({
      step: "Analysis pipeline",
      status: "error",
      error: error instanceof Error ? error.message : String(error),
    });

    throw error;
  }
}
