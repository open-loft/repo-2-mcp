import type { ToolExecutionResult } from "./types.js";

// Anakin API for repo analysis and tool generation
const ANAKIN_API = process.env.ANAKIN_API_URL || "http://localhost:3000";

// Scraping service backend
const SCRAPER_API = process.env.SCRAPER_API_URL || "http://localhost:8000";

/**
 * Route tool execution to appropriate backend service.
 * Maps MCP tool invocations to actual API calls.
 */
async function routeToolExecution(
  name: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  // Scraping tools
  if (name === "ScrapeSync") {
    return fetch(`${SCRAPER_API}/api/ScrapeSync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: args.url, generateJson: args.generateJson }),
    }).then((r) => r.json());
  }

  if (name === "CreateJob") {
    return fetch(`${SCRAPER_API}/api/CreateJob`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: args.url }),
    }).then((r) => r.json());
  }

  if (name === "GetJob") {
    return fetch(`${SCRAPER_API}/api/GetJob/${args.id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }).then((r) => r.json());
  }

  if (name === "CreateBatchJob") {
    return fetch(`${SCRAPER_API}/api/CreateBatchJob`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls: args.urls }),
    }).then((r) => r.json());
  }

  if (name === "GetBatchJob") {
    return fetch(`${SCRAPER_API}/api/GetBatchJob/${args.id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }).then((r) => r.json());
  }

  // Domain config tools
  if (name === "ListDomainConfigs") {
    return fetch(`${SCRAPER_API}/api/domain-configs`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }).then((r) => r.json());
  }

  if (name === "CreateDomainConfig") {
    return fetch(`${SCRAPER_API}/api/domain-configs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain: args.domain, config: args.config }),
    }).then((r) => r.json());
  }

  if (name === "GetDomainConfig") {
    return fetch(`${SCRAPER_API}/api/domain-configs/${args.domain}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }).then((r) => r.json());
  }

  if (name === "UpdateDomainConfig") {
    return fetch(`${SCRAPER_API}/api/domain-configs/${args.domain}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ config: args.config }),
    }).then((r) => r.json());
  }

  if (name === "DeleteDomainConfig") {
    return fetch(`${SCRAPER_API}/api/domain-configs/${args.domain}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    }).then((r) => r.json());
  }

  throw new Error(`Unknown tool: ${name}`);
}

/**
 * Execute a tool by routing to the appropriate backend service.
 */
export async function executeTool(
  name: string,
  args: Record<string, unknown>,
): Promise<ToolExecutionResult> {
  const timestamp = new Date().toISOString();

  try {
    // Determine which service to call
    const isScraper = [
      "ScrapeSync",
      "CreateJob",
      "GetJob",
      "CreateBatchJob",
      "GetBatchJob",
      "ListDomainConfigs",
      "CreateDomainConfig",
      "GetDomainConfig",
      "UpdateDomainConfig",
      "DeleteDomainConfig",
    ].includes(name);

    const apiUrl = isScraper ? SCRAPER_API : ANAKIN_API;

    // Execute the tool
    const result = await routeToolExecution(name, args);

    return {
      success: true,
      tool: name,
      receivedArgs: args,
      timestamp,
      execution: [
        `✓ Tool executed successfully`,
        ``,
        `Tool:       ${name}`,
        `Timestamp:  ${timestamp}`,
        `Backend:    ${apiUrl}`,
        `Arguments:`,
        JSON.stringify(args, null, 2),
        ``,
        `Result:`,
        JSON.stringify(result, null, 2),
      ].join("\n"),
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    const isScraper =
      name.includes("Scrape") ||
      name.includes("Job") ||
      name.includes("Domain");
    const backendUrl = isScraper ? SCRAPER_API : ANAKIN_API;

    return {
      success: false,
      tool: name,
      receivedArgs: args,
      timestamp,
      execution: [
        `✗ Tool execution failed`,
        ``,
        `Tool:       ${name}`,
        `Error:      ${errorMsg}`,
        `Backend:    ${backendUrl}`,
        ``,
        `Troubleshooting:`,
        isScraper
          ? `  1. Check scraper service on ${backendUrl}`
          : `  2. Make sure Anakin API running: cd apps/api && pnpm dev`,
        `  2. Verify the endpoint exists`,
        `  3. Check network connectivity`,
      ].join("\n"),
    };
  }
}
