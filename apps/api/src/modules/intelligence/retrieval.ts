interface TypedChunk {
  type: string;
}

export type RetrievalIntent =
  | "overview"
  | "entity-extraction"
  | "tool-extraction"
  | "workflow-extraction"
  | "architecture";

function byIntent(intent: RetrievalIntent): string[] {
  if (intent === "tool-extraction") {
    return ["api", "route", "example", "config"];
  }

  if (intent === "workflow-extraction") {
    return ["workflow", "guide", "documentation", "example"];
  }

  if (intent === "architecture") {
    return ["architecture", "config", "route", "code", "api"];
  }

  if (intent === "entity-extraction") {
    return ["documentation", "guide", "workflow", "code", "api"];
  }

  return [];
}

export function retrieveRelevantChunks<T extends TypedChunk>(
  chunks: T[],
  intent: RetrievalIntent,
): T[] {
  const allowed = byIntent(intent);

  if (allowed.length === 0) {
    return chunks;
  }

  const filtered = chunks.filter((chunk) => allowed.includes(chunk.type));

  if (filtered.length === 0) {
    return chunks;
  }

  return filtered;
}
