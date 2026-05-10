/**
 * Fast model for rapid extraction tasks
 * - Entities extraction
 * - Tools extraction (initial pass)
 * - Basic workflow detection
 * - Architecture identification
 *
 * Optimizes for speed and token efficiency
 */
export const FAST_MODEL = "google/gemini-2.0-flash-001";

/**
 * Deep model for final synthesis and complex reasoning
 * - Final MCP schema generation
 * - Complex workflow synthesis
 * - Advanced architectural patterns
 *
 * Optimizes for quality and accuracy
 */
export const DEEP_MODEL = "deepseek/deepseek-chat-v3-0324";

/**
 * Get the appropriate model for a stage
 */
export function getModelForStage(
  stage: "entities" | "tools" | "workflows" | "architecture" | "mcp",
): string {
  // Use deep model only for final MCP synthesis
  if (stage === "mcp") {
    return DEEP_MODEL;
  }

  // Use fast model for all extraction stages
  return FAST_MODEL;
}
