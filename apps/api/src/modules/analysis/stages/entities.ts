import {
  EntityExtractionResult,
  NormalizedChunk,
} from "../../../types/analysis.types";
import { runStructuredLLM } from "../../../services/structured-llm.service";

function summarizeChunks(chunks: NormalizedChunk[], limit = 30) {
  return chunks.slice(0, limit).map((chunk) => ({
    path: chunk.path,
    type: chunk.type,
    content: chunk.content.slice(0, 1700),
  }));
}

const FALLBACK: EntityExtractionResult = {
  entities: [],
};

export async function extractEntities(chunks: NormalizedChunk[]) {
  const prompt = `
Extract software entities from this repository.

Entities can include: domain objects, aggregates, resources, bounded contexts,
major data objects, and business-level concepts.

Return strict JSON:
{
  "entities": [
    {
      "name": "",
      "description": "",
      "confidence": 0,
      "sources": []
    }
  ]
}

Repository Chunks:
${JSON.stringify(summarizeChunks(chunks), null, 2)}
`;

  return runStructuredLLM<EntityExtractionResult>(prompt, FALLBACK);
}
