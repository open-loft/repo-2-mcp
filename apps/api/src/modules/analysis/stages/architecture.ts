import {
  ArchitectureResult,
  NormalizedChunk,
} from "../../../types/analysis.types";
import { runStructuredLLM } from "../../../services/structured-llm.service";

function summarizeChunks(chunks: NormalizedChunk[], limit = 40) {
  return chunks.slice(0, limit).map((chunk) => ({
    path: chunk.path,
    type: chunk.type,
    content: chunk.content.slice(0, 1700),
  }));
}

const FALLBACK: ArchitectureResult = {
  nodes: [],
  edges: [],
};

export async function generateArchitecture(chunks: NormalizedChunk[]) {
  const prompt = `
Generate an architecture graph from the repository.

Need:
- nodes
- edges

Node type examples:
- frontend
- backend
- database
- queue
- api
- auth
- integration

Return strict JSON:
{
  "nodes": [
    {
      "id": "",
      "type": "",
      "label": "",
      "sources": []
    }
  ],
  "edges": [
    {
      "from": "",
      "to": "",
      "type": ""
    }
  ]
}

Repository Chunks:
${JSON.stringify(summarizeChunks(chunks), null, 2)}
`;

  return runStructuredLLM<ArchitectureResult>(prompt, FALLBACK);
}
