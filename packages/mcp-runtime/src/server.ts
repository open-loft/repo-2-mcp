import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { loadTools } from "./tool-loader.js";
import { buildZodShape } from "./schema-validator.js";
import { executeTool } from "./tool-executor.js";

async function main(): Promise<void> {
  const server = new McpServer({
    name: "repo2mcp",
    version: "1.0.0",
  });

  const generated = loadTools();

  if (generated.tools.length === 0) {
    console.error(
      "[server] No tools loaded — server will start but expose no tools.",
    );
    console.error(
      "[server] Run an analysis via the API to populate src/generated/tools.json",
    );
  }

  if (generated.metadata?.repoUrl) {
    console.error(
      `[server] Tools generated from: ${generated.metadata.repoUrl}`,
    );
  }

  for (const tool of generated.tools) {
    const shape = buildZodShape(tool.parameters);

    server.tool(tool.name, tool.description, shape, async (args) => {
      const typedArgs = args as Record<string, unknown>;
      const result = await executeTool(tool.name, typedArgs);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    });
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error(
    `[server] Repo2MCP MCP server running — ${generated.tools.length} tool(s) registered`,
  );
}

main().catch((err) => {
  console.error("[server] Fatal error:", err);
  process.exit(1);
});
