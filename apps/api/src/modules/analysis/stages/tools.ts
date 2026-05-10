import {
  NormalizedChunk,
  ToolInferenceResult,
} from "../../../types/analysis.types";
import { runStructuredLLM } from "../../../services/structured-llm.service";

function summarizeChunks(chunks: NormalizedChunk[], limit = 40) {
  return chunks.slice(0, limit).map((chunk) => ({
    path: chunk.path,
    type: chunk.type,
    content: chunk.content.slice(0, 1700),
  }));
}

const FALLBACK: ToolInferenceResult = {
  tools: [],
};

export async function inferTools(chunks: NormalizedChunk[]) {
  const prompt = `
You are generating MCP-compatible tools.

Infer executable developer actions only.
Do not return framework names or libraries.

GOOD examples:
- createUser
- generateInvoice
- createApiRoute

BAD examples:
- React
- Next.js
- Tailwind

Each tool must include:
- name
- description
- parameters (JSON schema-style object)
- confidence (0 to 1)
- sources (list of file paths)

Return strict JSON:
{
  "tools": [
    {
      "name": "",
      "description": "",
      "parameters": {},
      "confidence": 0,
      "sources": []
    }
  ]
}

Repository Chunks:
${JSON.stringify(summarizeChunks(chunks), null, 2)}
`;

  return runStructuredLLM<ToolInferenceResult>(prompt, FALLBACK);
}
