import {
  NormalizedChunk,
  WorkflowExtractionResult,
} from "../../../types/analysis.types";
import { runStructuredLLM } from "../../../services/structured-llm.service";

function summarizeChunks(chunks: NormalizedChunk[], limit = 30) {
  return chunks.slice(0, limit).map((chunk) => ({
    path: chunk.path,
    type: chunk.type,
    content: chunk.content.slice(0, 1700),
  }));
}

const FALLBACK: WorkflowExtractionResult = {
  workflows: [],
};

export async function extractWorkflows(chunks: NormalizedChunk[]) {
  const prompt = `
Extract operational workflows from this repository.

Examples:
- authentication flow
- deployment flow
- billing flow
- API request lifecycle

Return strict JSON:
{
  "workflows": [
    {
      "name": "",
      "description": "",
      "steps": [],
      "sources": []
    }
  ]
}

Repository Chunks:
${JSON.stringify(summarizeChunks(chunks), null, 2)}
`;

  return runStructuredLLM<WorkflowExtractionResult>(prompt, FALLBACK);
}
