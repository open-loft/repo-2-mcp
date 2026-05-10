# Repo2MCP

Repo2MCP is an AI-native platform that turns software repositories and documentation into MCP-compatible tool interfaces.

Given a repository URL, it ingests source and docs content, extracts capabilities with LLM-driven stages, and generates structured outputs such as inferred tools, workflows, architecture summaries, and MCP-ready schemas.

This repository is maintained as an open-source project under OpenLoft.

## Why This Exists

Modern repositories are hard for both AI agents and new engineers to understand quickly. Information is scattered across README files, docs portals, route handlers, and examples. Repo2MCP compresses that discovery work into a structured pipeline.

## What It Produces

- Repository overview and capability summary
- Inferred domain entities
- Inferred actionable tools
- Workflow extraction
- Architecture summary
- MCP-compatible tool schema output

## High-Level Architecture

```text
			  +---------------------------+
			  |        Frontend UI        |
			  |  apps/docs (Next.js app)  |
			  +-------------+-------------+
					    |
					    v
			  +---------------------------+
			  |     API Orchestration     |
			  |   apps/api (Fastify API)  |
			  +-------------+-------------+
					    |
	  +-------------------------+-------------------------+
	  v                         v                         v
  +-------------+          +------------------+      +----------------+
  | Repo Intake |          | Anakin Map/Crawl |      | GitHub Metadata|
  +------+------+
	   |                             |
	   +-------------+---------------+
			     v
		 +--------------------+
		 | Content Normalizer |
		 +---------+----------+
			     |
			     v
		 +--------------------+
		 | Intelligence Stages|
		 | (parallel analysis)|
		 +---------+----------+
			     |
	  +--------------+---------------+
	  v              v               v
  +-------------+ +-------------+ +----------------+
  | MCP Generator| | Workflows   | | Architecture  |
  +-------------+ +-------------+ +----------------+
			     |
			     v
		 +---------------------+
		 | MCP Runtime Server  |
		 | packages/mcp-runtime|
		 +---------------------+
```

## Analysis Pipeline (Implemented)

The backend pipeline in `apps/api` follows this flow:

1. Repository scrape and local content extraction
2. Documentation URL discovery (repo content + metadata)
3. Optional Anakin Map/Crawl ingestion (if API key is configured)
4. Content normalization into chunked records
5. Parallel intelligence stages:
   - repository understanding
   - entity extraction
   - tool inference
   - workflow extraction
   - architecture generation
6. MCP schema generation from inferred tools

## Monorepo Structure

```text
apps/
  api/                 Fastify orchestration and intelligence pipeline
  docs/                Next.js UI/dashboard (project docs frontend)

packages/
  mcp-runtime/         MCP stdio runtime adapter for generated tools
  ui/                  Shared UI components
  eslint-config/       Shared lint configuration
  typescript-config/   Shared TypeScript configs

docs/
  repo-2-mcp.md        Full product/system architecture narrative
  mcp-runtime.md       MCP runtime direction and design notes
  tech-stack.md        Stack summary
```

## API Surface (Current)

`apps/api` exposes:

- `GET /health`
- `POST /api/analyze`
- Tool execution endpoints under `/api/*` (used by the MCP runtime adapter), including:
  - scrape sync/job operations
  - batch job operations
  - domain config CRUD operations

## MCP Runtime

`packages/mcp-runtime` converts generated tool metadata into a real MCP stdio server.

- Loads generated tools from `src/generated/tools.json`
- Validates input schemas and registers tools dynamically
- Routes execution to backend APIs using `ANAKIN_API_URL` and `SCRAPER_API_URL`

## Local Development

### Prerequisites

- Node.js 18+
- pnpm 9+

### Install

```bash
pnpm install
```

### Run all workspaces (Turbo)

```bash
pnpm dev
```

### Run specific packages

```bash
# API
pnpm --filter repo2mcp-api dev

# Next.js docs app
pnpm --filter docs dev

# MCP runtime
pnpm --filter @repo/mcp-runtime dev
```

### Build

```bash
pnpm build
```

## Environment Variables

### API (`apps/api`)

Create an `.env` file for the API service with:

```env
PORT=8080

OPENROUTER_API_KEY=
OPENROUTER_MODEL=

GITHUB_TOKEN=

ANAKIN_API_KEY=
ANAKIN_BASE_URL=
```

Notes:
- Some ingestion paths degrade gracefully when `ANAKIN_API_KEY` is not provided.
- LLM and GitHub-backed stages require valid credentials.

### MCP Runtime (`packages/mcp-runtime`)

Optional runtime overrides:

```env
ANAKIN_API_URL=http://localhost:3000
SCRAPER_API_URL=http://localhost:8000
TOOLS_FILE_PATH=/absolute/path/to/tools.json
```

## Typical End-to-End Flow

1. Start API service
2. Call `POST /api/analyze` with a repository URL
3. Pipeline generates analysis and MCP-compatible tools
4. Generated tools are loaded by `packages/mcp-runtime`
5. Connect an MCP client to the runtime over stdio

## Scope and Current State

This repository currently focuses on analysis and MCP generation quality for incremental open-source development.

Current focus:
- repository/docs ingestion
- multi-stage intelligence extraction
- MCP-compatible output generation

Not yet fully in scope:
- production-grade hosted MCP runtime orchestration
- deep AST-level static analysis across all languages
- auth-heavy enterprise integration workflows

## Documentation Map

- System architecture and vision: `docs/repo-2-mcp.md`
- MCP runtime notes: `docs/mcp-runtime.md`
- Tech stack summary: `docs/tech-stack.md`
- API implementation docs and pipeline notes: `apps/api/docs/`

## Contributing

Contributions are welcome. If you plan to open a large change, open an issue first to align on architecture and scope.

## License

This project is licensed under the MIT License.
