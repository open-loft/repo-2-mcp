import { NormalizedChunk } from "../../types/analysis.types";
import { scoreChunk } from "./scoring.service";

export type RetrievalStage =
  | "entities"
  | "tools"
  | "workflows"
  | "architecture"
  | "overview";

/**
 * Retrieve stage-specific chunks based on content type filtering and scoring
 *
 * Different stages need different types of content:
 * - entities: architecture, configuration, documentation
 * - tools: api, routes, examples
 * - workflows: workflow, documentation, examples
 * - architecture: architecture, code, documentation
 * - overview: documentation, code, api
 */
export function retrieveChunks(
  chunks: NormalizedChunk[],
  options: {
    stage: RetrievalStage;
    limit?: number;
  },
): NormalizedChunk[] {
  const limit = options.limit ?? 12;

  const filtered = chunks.filter((chunk) => {
    const type = chunk.type;

    if (options.stage === "tools") {
      // Tools need API definitions and examples
      return type === "api" || type === "route" || type === "example";
    }

    if (options.stage === "workflows") {
      // Workflows need workflow definitions and guides
      return (
        type === "workflow" || type === "documentation" || type === "example"
      );
    }

    if (options.stage === "architecture") {
      // Architecture needs code and documentation
      return type === "code" || type === "documentation";
    }

    if (options.stage === "entities") {
      // Entities need comprehensive context
      return type !== "code"; // Exclude low-level code
    }

    if (options.stage === "overview") {
      // Overview needs high-level content
      return type === "documentation" || type === "code";
    }

    return true;
  });

  // Score and sort
  return filtered
    .map((chunk) => ({
      chunk,
      score: scoreChunk(chunk),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.chunk);
}

/**
 * Retrieve chunks for a specific purpose with custom filtering
 */
export function retrieveChunksForStage(
  chunks: NormalizedChunk[],
  stage: RetrievalStage,
  limit: number = 12,
): NormalizedChunk[] {
  return retrieveChunks(chunks, { stage, limit });
}
