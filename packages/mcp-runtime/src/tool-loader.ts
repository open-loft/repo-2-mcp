import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { GeneratedToolsFile, MCPTool } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveToolsFilePath(): string {
  const fromEnv = process.env.TOOLS_FILE_PATH;
  if (fromEnv && fs.existsSync(fromEnv)) {
    return fromEnv;
  }

  const candidates = [
    path.join(__dirname, "generated", "tools.json"),
    path.join(__dirname, "..", "src", "generated", "tools.json"),
    path.join(process.cwd(), "src", "generated", "tools.json"),
    path.join(process.cwd(), "dist", "generated", "tools.json"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return candidates[0];
}

function isValidTool(value: unknown): value is MCPTool {
  if (typeof value !== "object" || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj["name"] === "string" && typeof obj["description"] === "string"
  );
}

/**
 * Loads and validates the generated tools.json file.
 * Returns a validated GeneratedToolsFile — throws on malformed data.
 */
export function loadTools(): GeneratedToolsFile {
  const toolsFile = resolveToolsFilePath();

  if (!fs.existsSync(toolsFile)) {
    console.error(`[tool-loader] tools.json not found at: ${toolsFile}`);
    console.error(
      `[tool-loader] Run the API analysis first to generate tools.json`,
    );
    return { tools: [] };
  }

  let raw: string;
  try {
    raw = fs.readFileSync(toolsFile, "utf-8");
  } catch (err) {
    throw new Error(`[tool-loader] Failed to read tools.json: ${String(err)}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `[tool-loader] tools.json is not valid JSON: ${String(err)}`,
    );
  }

  if (typeof parsed !== "object" || parsed === null || !("tools" in parsed)) {
    throw new Error(
      `[tool-loader] tools.json must have a top-level "tools" array`,
    );
  }

  const file = parsed as Record<string, unknown>;

  if (!Array.isArray(file["tools"])) {
    throw new Error(`[tool-loader] "tools" must be an array`);
  }

  const tools: MCPTool[] = [];
  const invalid: number[] = [];

  for (let i = 0; i < file["tools"].length; i++) {
    const entry = file["tools"][i];
    if (isValidTool(entry)) {
      tools.push(entry as MCPTool);
    } else {
      invalid.push(i);
    }
  }

  if (invalid.length > 0) {
    console.error(
      `[tool-loader] Skipped ${invalid.length} invalid tool entries at indices: ${invalid.join(", ")}`,
    );
  }

  const metadata =
    typeof file["metadata"] === "object" && file["metadata"] !== null
      ? (file["metadata"] as GeneratedToolsFile["metadata"])
      : undefined;

  console.error(
    `[tool-loader] Loaded ${tools.length} tool(s) from tools.json at ${toolsFile}`,
  );

  return { tools, metadata };
}
