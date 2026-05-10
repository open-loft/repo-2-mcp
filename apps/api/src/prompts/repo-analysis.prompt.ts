export const REPO_ANALYSIS_PROMPT = `
You are an expert software architect.

Analyze the repository content.

Infer:
- project purpose
- capabilities
- entities
- APIs
- tools
- workflows
- architecture

Return STRICT JSON.

Output format:

{
  "summary": "",
  "entities": [],
  "tools": [],
  "workflows": [],
  "architecture": {
    "nodes": [],
    "edges": []
  }
}
`;
