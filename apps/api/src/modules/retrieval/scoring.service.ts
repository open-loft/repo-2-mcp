import { NormalizedChunk } from "../../types/analysis.types";

/**
 * Score a chunk based on:
 * - Content type priority
 * - Semantic tags
 * - Content signals (keywords)
 */
export function scoreChunk(chunk: NormalizedChunk): number {
  let score = 0;

  /**
   * Type Priority
   */
  if (chunk.type === "api") {
    score += 100;
  }

  if (chunk.type === "workflow") {
    score += 90;
  }

  if (chunk.type === "route") {
    score += 85;
  }

  if (chunk.type === "documentation") {
    score += 60;
  }

  if (chunk.type === "example") {
    score += 50;
  }

  if (chunk.type === "code") {
    score += 30;
  }

  /**
   * Content Signals
   */
  const lower = chunk.content.toLowerCase();

  // API signals
  if (lower.includes("endpoint")) {
    score += 20;
  }

  if (lower.includes("mutation") || lower.includes("query")) {
    score += 20;
  }

  if (
    lower.includes("post") ||
    lower.includes("get") ||
    lower.includes("put")
  ) {
    score += 15;
  }

  if (lower.includes("parameter") || lower.includes("argument")) {
    score += 10;
  }

  // Architectural signals
  if (lower.includes("architecture") || lower.includes("design")) {
    score += 25;
  }

  if (lower.includes("pattern")) {
    score += 15;
  }

  // Workflow signals
  if (lower.includes("flow") || lower.includes("process")) {
    score += 15;
  }

  if (lower.includes("integration")) {
    score += 10;
  }

  // Quality signals
  if (lower.includes("example") || lower.includes("sample")) {
    score += 10;
  }

  if (lower.includes("error") || lower.includes("exception")) {
    score += 8;
  }

  /**
   * Content length signal (favor dense, meaningful chunks)
   */
  const contentLength = chunk.content.length;
  if (contentLength > 500 && contentLength < 5000) {
    score += 10; // Good size for information density
  }

  return Math.max(0, score);
}

/**
 * Sort chunks by score descending
 */
export function sortChunksByScore(
  chunks: NormalizedChunk[],
): NormalizedChunk[] {
  return chunks
    .map((chunk) => ({
      chunk,
      score: scoreChunk(chunk),
    }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.chunk);
}
