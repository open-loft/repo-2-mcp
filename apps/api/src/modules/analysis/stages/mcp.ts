import {
  MCPGenerationResult,
  ToolInferenceResult,
} from "../../../types/analysis.types";
import { runStructuredLLM } from "../../../services/structured-llm.service";

const FALLBACK: MCPGenerationResult = {
  tools: [],
};

export async function generateMCP(tools: ToolInferenceResult) {
  const prompt = `
Generate an MCP server JSON tools block from inferred tools.

Tools:
${JSON.stringify(tools, null, 2)}

Return strict JSON:
{
  "tools": []
}
`;

  return runStructuredLLM<MCPGenerationResult>(prompt, FALLBACK);
}
