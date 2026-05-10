import { runLLM } from "../../services/llm.service";

import { REPO_ANALYSIS_PROMPT } from "../../prompts/repo-analysis.prompt";

export async function analyzeRepository(repoData: any) {
  const prompt = `
${REPO_ANALYSIS_PROMPT}

README:
${repoData.readme}

PACKAGE.JSON:
${JSON.stringify(repoData.packageJson, null, 2)}
`;

  const result = await runLLM(prompt);

  return JSON.parse(result || "{}");
}
