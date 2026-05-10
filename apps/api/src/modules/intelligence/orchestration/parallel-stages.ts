import { logger } from "../../../config/logger";
import {
  NormalizedChunk,
  EntityExtractionResult,
  ToolInferenceResult,
  WorkflowExtractionResult,
  ArchitectureResult,
  RepositoryOverview,
} from "../../../types/analysis.types";
import { retrieveChunks } from "../../retrieval/retrieval.service";

import { extractEntities } from "../../analysis/stages/entities";
import { inferTools } from "../../analysis/stages/tools";
import { extractWorkflows } from "../../analysis/stages/workflows";
import { generateArchitecture } from "../../analysis/stages/architecture";
import { understandRepository } from "../../analysis/stages/understand";

/**
 * Run all intelligence stages in parallel
 * This is a safer version that reuses existing stage functions
 * but executes them concurrently instead of sequentially
 */
export async function runParallelIntelligenceStages(
  chunks: NormalizedChunk[],
): Promise<{
  entities: EntityExtractionResult;
  tools: ToolInferenceResult;
  workflows: WorkflowExtractionResult;
  architecture: ArchitectureResult;
  overview: RepositoryOverview;
  metadata: {
    entityChunkCount: number;
    toolChunkCount: number;
    workflowChunkCount: number;
    architectureChunkCount: number;
    overviewChunkCount: number;
  };
}> {
  logger.info(
    { chunkCount: chunks.length },
    "Starting parallel intelligence stages",
  );

  const startTime = Date.now();

  /**
   * STAGE 1: Retrieve stage-specific chunks
   * Different stages need different types of content
   */
  logger.debug("Retrieving stage-specific chunks");

  const entityChunks = retrieveChunks(chunks, { stage: "entities", limit: 15 });
  const toolChunks = retrieveChunks(chunks, { stage: "tools", limit: 15 });
  const workflowChunks = retrieveChunks(chunks, {
    stage: "workflows",
    limit: 15,
  });
  const architectureChunks = retrieveChunks(chunks, {
    stage: "architecture",
    limit: 15,
  });
  const overviewChunks = retrieveChunks(chunks, {
    stage: "overview",
    limit: 10,
  });

  /**
   * STAGE 2: Execute all stages in parallel
   * This is where the major performance gain comes from
   * All stages execute concurrently instead of sequentially
   */
  logger.info("Executing all analysis stages in parallel");

  const [entities, tools, workflows, architecture, overview] =
    await Promise.all([
      extractEntities(entityChunks),
      inferTools(toolChunks),
      extractWorkflows(workflowChunks),
      generateArchitecture(architectureChunks),
      understandRepository(overviewChunks),
    ]);

  const elapsed = Date.now() - startTime;

  logger.info(
    {
      elapsedMs: elapsed,
      stageCount: 5,
      avgPerStage: Math.round(elapsed / 5),
    },
    "Parallel intelligence stages completed",
  );

  return {
    entities,
    tools,
    workflows,
    architecture,
    overview,
    metadata: {
      entityChunkCount: entityChunks.length,
      toolChunkCount: toolChunks.length,
      workflowChunkCount: workflowChunks.length,
      architectureChunkCount: architectureChunks.length,
      overviewChunkCount: overviewChunks.length,
    },
  };
}
