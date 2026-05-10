import {
  NormalizedChunk,
  RepositoryOverview,
} from "../../../types/analysis.types";
import { runStructuredLLM } from "../../../services/structured-llm.service";

function summarizeChunks(chunks: NormalizedChunk[], limit = 24) {
  return chunks.slice(0, limit).map((chunk) => ({
    path: chunk.path,
    type: chunk.type,
    content: chunk.content.slice(0, 1800),
  }));
}

const FALLBACK: RepositoryOverview = {
  summary: "Repository overview unavailable",
  domain: "unknown",
  capabilities: [],
  frameworks: [],
  stack: [],
};

export async function understandRepository(chunks: NormalizedChunk[]) {
  const prompt = `
You are an expert software architect.

Understand this repository and infer:
- what this project does
- its core domain
- primary capabilities
- frameworks and ecosystem
- technology stack

Return strict JSON in this shape:
{
  "summary": "",
  "domain": "",
  "capabilities": [],
  "frameworks": [],
  "stack": []
}

Repository Chunks:
${JSON.stringify(summarizeChunks(chunks), null, 2)}
`;

  return runStructuredLLM<RepositoryOverview>(prompt, FALLBACK);
}
