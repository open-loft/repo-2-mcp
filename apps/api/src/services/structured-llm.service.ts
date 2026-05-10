import { logger } from "../config/logger";

import { runLLM } from "./llm.service";

function extractJsonCandidate(raw: string): string {
  const fencedMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);

  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");

  if (start !== -1 && end !== -1 && end > start) {
    return raw.slice(start, end + 1);
  }

  return raw.trim();
}

export async function runStructuredLLM<T>(
  prompt: string,
  fallbackValue: T,
): Promise<T> {
  const raw = (await runLLM(prompt)) ?? "";
  const candidate = extractJsonCandidate(raw);

  try {
    return JSON.parse(candidate) as T;
  } catch (error) {
    logger.warn(
      {
        error,
        preview: raw.slice(0, 700),
      },
      "LLM response was not valid JSON, returning fallback value",
    );

    return fallbackValue;
  }
}
