# Repo2MCP — System Design & Architecture

## Overview

Repo2MCP is an AI-native developer infrastructure platform that converts repositories, documentation, and developer-facing web resources into MCP-compatible tools and interfaces.

The system ingests repositories and documentation, extracts capabilities using LLMs, builds structured understanding of the software system, and generates:

- MCP-compatible tool definitions
- Architecture understanding
- AI-usable workflows
- Structured entity/action graphs
- Playground interactions
- AI onboarding summaries

---

# 1. Problem Statement

Modern repositories are difficult for AI systems and developers to understand because:

- Documentation is fragmented
- APIs are inconsistently structured
- Architecture is hidden across multiple files
- Workflows are implicit
- Tool definitions are manual
- MCP interfaces require developer effort

Repo2MCP aims to automatically infer and generate AI-compatible interfaces from existing repositories.

---

# 2. Product Goals

## Primary Goal

Transform repositories into structured AI-operable systems.

---

## Secondary Goals

- Reduce onboarding time for developers
- Generate MCP tools automatically
- Infer workflows and entities
- Create architecture understanding
- Provide AI-friendly abstractions over repositories

---

# 3. Product Scope

## In Scope

### Repository Analysis
- GitHub repository ingestion
- README parsing
- Documentation scraping
- API route discovery
- OpenAPI discovery
- SDK snippet extraction

### AI Intelligence
- Capability extraction
- Entity inference
- Action/tool inference
- Architecture summarization
- Workflow understanding

### Output Generation
- MCP tool schemas
- Tool descriptions
- Architecture graphs
- AI summaries
- Playground interactions

---

## Out of Scope

### Runtime Infrastructure
- Real MCP runtime hosting
- Real execution environment
- OAuth integrations
- Production deployment orchestration

### Deep Static Analysis
- Full repository AST indexing
- Cross-file dependency correctness
- Full semantic compilation
- Runtime tracing

---

# 4. High-Level System Architecture

```text
                    ┌─────────────────────┐
                    │      Frontend       │
                    │  Next.js Dashboard  │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    Fastify API      │
                    │  Orchestration API  │
                    └──────────┬──────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
┌────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│ Repo Intake    │   │ Scraper Service  │   │ GitHub Service   │
│ Service        │   │ (Anakin)         │   │ Metadata Fetcher │
└────────────────┘   └──────────────────┘   └──────────────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │ Content Normalizer  │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │ Intelligence Layer  │
                    │      (LLM)          │
                    └──────────┬──────────┘
                               │
         ┌─────────────────────┼────────────────────┐
         ▼                     ▼                    ▼
┌────────────────┐  ┌────────────────┐  ┌────────────────────┐
│ MCP Generator  │  │ Graph Builder  │  │ Playground Engine  │
└────────────────┘  └────────────────┘  └────────────────────┘
```

---

# 5. Core System Components

# 5.1 Frontend Layer

## Responsibilities

- Repository input UI
- Visualization dashboard
- Architecture graph rendering
- MCP schema display
- Playground interaction
- Progress updates

---

## Suggested Stack

### Framework
- Next.js
- React
- TypeScript

### UI
- TailwindCSS
- shadcn/ui

### Visualization
- React Flow

### Code Rendering
- Monaco Editor

---

## Main Screens

### Landing Page
Responsibilities:
- Accept repository URL
- Showcase examples
- Explain workflow

---

### Analysis Dashboard
Tabs:
- Overview
- Architecture
- Extracted Tools
- Playground
- MCP Output

---

### MCP Output Viewer
Responsibilities:
- Show generated schemas
- Allow copying/downloading
- Display structured JSON

---

# 5.2 API Orchestration Layer

## Responsibilities

- Request orchestration
- Job lifecycle management
- Service coordination
- Queue handling
- Error management
- Streaming progress updates

---

## Suggested Stack

- Fastify
- TypeScript

---

## Core Endpoints

### Analyze Repository

```http
POST /api/analyze
```

Input:

```json
{
  "repoUrl": "https://github.com/example/repo"
}
```

---

### Fetch Analysis Result

```http
GET /api/analysis/:id
```

---

### Playground Interaction

```http
POST /api/playground/run
```

---

# 5.3 Repository Intake Service

## Responsibilities

- Validate GitHub repository
- Extract metadata
- Discover documentation locations
- Identify likely API files
- Determine repository type

---

## Inputs

- GitHub repository URL

---

## Outputs

```json
{
  "name": "repo-name",
  "language": "typescript",
  "framework": "nextjs",
  "docs": [],
  "routes": [],
  "examples": []
}
```

---

## Detection Heuristics

### Framework Detection

Examples:

- `next.config.js` → Next.js
- `fastify` dependency → Fastify
- `express` dependency → Express
- `requirements.txt` + `fastapi` → FastAPI

---

### API Discovery

Search for:

- `/api`
- `/routes`
- `/controllers`
- `openapi.yaml`
- `swagger.json`

---

# 5.4 Scraper Layer

## Responsibilities

- Extract structured content
- Scrape docs pages
- Convert HTML → Markdown
- Normalize developer documentation

---

## Primary Technology

- Anakin Universal Scraper

---

## Scraped Sources

### GitHub Sources

- README.md
- docs/
- examples/
- package.json
- route files

---

### External Documentation

- Docs websites
- Swagger pages
- API references
- SDK docs

---

## Scraper Output Format

```json
{
  "type": "documentation",
  "source": "README.md",
  "content": "...",
  "metadata": {}
}
```

---

# 5.5 Content Normalization Layer

## Responsibilities

Transform heterogeneous scraped content into unified structured records.

---

## Goals

- Remove irrelevant noise
- Normalize markdown
- Chunk content for LLM processing
- Attach semantic metadata

---

## Normalized Schema

```json
{
  "id": "chunk_1",
  "type": "route",
  "title": "Create User API",
  "content": "...",
  "metadata": {
    "language": "typescript",
    "path": "/api/users"
  }
}
```

---

## Chunking Strategy

### Documentation Chunks

Chunk by:
- headings
- sections
- endpoint groups

---

### Code Chunks

Chunk by:
- exports
- route handlers
- controller methods

---

# 5.6 Intelligence Layer (LLM System)

This is the core intelligence engine.

---

## Responsibilities

- Repository understanding
- Entity extraction
- Tool inference
- Workflow detection
- Architecture summarization
- Capability mapping

---

# 6. LLM Architecture

# 6.1 Multi-Stage Processing Pipeline

```text
Raw Content
    ↓
Normalization
    ↓
Chunk Classification
    ↓
Entity Extraction
    ↓
Action/Tool Inference
    ↓
Workflow Synthesis
    ↓
Architecture Reasoning
    ↓
MCP Generation
```

---

# 6.2 Stage 1 — Repository Understanding

## Goal

Understand:

- What the repository does
- System purpose
- Domain
- Main capabilities

---

## Prompt Responsibilities

Extract:

- Product category
- Main functionality
- APIs
- Core workflows
- Key entities

---

## Example Output

```json
{
  "summary": "Billing and invoicing platform",
  "entities": ["Invoice", "Customer", "Payment"],
  "capabilities": [
    "Create invoices",
    "Process payments",
    "Refund transactions"
  ]
}
```

---

# 6.3 Stage 2 — Entity Extraction

## Goal

Infer domain entities.

---

## Example Entities

- User
- Workspace
- Invoice
- Transaction
- File
- Project

---

## Extraction Sources

- API routes
- Documentation
- Schemas
- Examples
- Database models

---

## Output Format

```json
{
  "entities": [
    {
      "name": "Invoice",
      "fields": ["id", "amount", "status"]
    }
  ]
}
```

---

# 6.4 Stage 3 — Action / Tool Inference

## Goal

Infer executable developer actions.

---

## Example Tools

```json
[
  "createUser",
  "deleteWorkspace",
  "generateInvoice"
]
```

---

## Tool Detection Sources

- REST routes
- SDK examples
- CLI commands
- Documentation examples
- OpenAPI specs

---

## Tool Schema

```json
{
  "name": "createInvoice",
  "description": "Create a new invoice",
  "parameters": {
    "customerId": "string",
    "amount": "number"
  }
}
```

---

# 6.5 Stage 4 — Workflow Extraction

## Goal

Infer multi-step operational flows.

---

## Example Workflow

```text
Create Customer
    ↓
Create Invoice
    ↓
Process Payment
    ↓
Send Receipt
```

---

## Sources

- Documentation guides
- Tutorial examples
- SDK snippets
- API sequences

---

# 6.6 Stage 5 — Architecture Understanding

## Goal

Generate high-level architecture representation.

---

## Example Output

```json
{
  "services": [
    "API Gateway",
    "Database",
    "Auth Service"
  ],
  "relationships": []
}
```

---

## Visualization Targets

- Frontend
- Backend
- APIs
- Databases
- Queues
- External integrations

---

# 6.7 Stage 6 — MCP Generation

## Goal

Generate AI-compatible tool definitions.

---

## MCP Output Example

```json
{
  "tools": [
    {
      "name": "createUser",
      "description": "Create a user",
      "inputSchema": {
        "email": "string"
      }
    }
  ]
}
```

---

# 7. Prompt Engineering Strategy

# 7.1 Prompt Layers

## System Prompt

Defines:
- extraction rules
- output structure
- hallucination constraints

---

## Repository Context Prompt

Provides:
- normalized repository chunks
- metadata
- framework information

---

## Specialized Extraction Prompt

Dedicated prompts for:
- entities
- tools
- workflows
- architecture

---

# 7.2 Structured Output Strategy

All outputs should enforce:

- strict JSON
- deterministic fields
- schema validation

---

# 7.3 Hallucination Prevention

Rules:

- Only infer from visible evidence
- Confidence scoring
- Source references
- Avoid unsupported assumptions

---

## Example

```json
{
  "tool": "createInvoice",
  "confidence": 0.92,
  "sources": ["routes/invoice.ts"]
}
```

---

# 8. Graph & Relationship Engine

## Goal

Represent repository understanding as a structured graph.

---

## Node Types

- Entity
- API
- Workflow
- Service
- Database
- Integration

---

## Edge Types

- calls
- depends_on
- creates
- updates
- authenticates

---

## Example

```text
User API ──creates──► User Entity
Auth Service ──secures──► Billing API
```

---

# 9. Playground Engine

## Goal

Allow users to interact with inferred tools.

---

## Example Input

```text
Create a new invoice for customer X
```

---

## Internal Flow

```text
Natural Language Query
    ↓
Intent Matching
    ↓
Tool Selection
    ↓
Parameter Mapping
    ↓
  Simulated MCP Invocation
```

---

## Current Scope

Default mode uses simulated execution for safe local experimentation.

Production integrations can be attached with real API connectors.

---

# 10. MCP Generator

## Responsibilities

Generate:

- tool definitions
- parameter schemas
- descriptions
- example payloads
- prompts

---

## Output Formats

### JSON

```json
{
  "tools": []
}
```

---

### Markdown Docs

```markdown
# Available Tools
- createUser
- createInvoice
```

---

# 11. Data Storage Strategy

# Storage Recommendation

Use lightweight storage.

---

## Suggested Stack

- Redis (optional)
- PostgreSQL (optional)
- In-memory jobs

---

## Minimal Required Persistence

Store:

- repository metadata
- analysis results
- generated MCP schemas

---

# 12. Job Processing

## Why Needed

Repository analysis is asynchronous.

---

## Suggested Flow

```text
Create Analysis Job
    ↓
Queue Processing
    ↓
Scraping
    ↓
Normalization
    ↓
LLM Analysis
    ↓
Result Generation
```

---

## Suggested Tools

- BullMQ
- Redis

---

# 13. Error Handling Strategy

## Common Failure Cases

- Invalid repository
- Missing docs
- LLM malformed JSON
- Scraper failures
- Rate limiting

---

## Recovery Strategies

### Retry Mechanisms

Retry:
- scraping
- LLM generation
- parsing

---

### Graceful Fallbacks

If:
- routes unavailable
→ rely on docs

If:
- docs unavailable
→ rely on README

---

# 14. Performance Strategy

## Goals

Performance target:

- < 30 seconds analysis time
- Fast perceived responsiveness

---

## Techniques

### Parallel Scraping

Scrape multiple sources simultaneously.

---

### Streaming UI

Display:
- progress
- extracted tools
- architecture incrementally

---

### LLM Chunk Batching

Batch repository chunks.

---

# 15. Security Considerations

## Current Scope

Minimal but important.

---

## Required Protections

- Validate GitHub URLs
- Rate limit API
- Limit repository size
- Prevent arbitrary file fetching

---

## Avoid

- executing repository code
- cloning untrusted binaries
- running shell commands from repos

---

# 16. Observability

## Logging

Track:

- scraper stages
- LLM stages
- failures
- token usage
- analysis duration

---

## Suggested Tools

- Pino
- OpenTelemetry (optional)

---

# 17. Deployment Strategy

# Deployment Recommendation

Keep deployment extremely simple.

---

## Suggested Setup

### Frontend
- Vercel

### Backend
- Railway / Render / VM

### Redis
- Upstash

---

# 18. Future Architecture Evolution

# Phase 2

## Deep Semantic Analysis

Add:

- AST parsing
- dependency graphs
- semantic route understanding
- type inference

---

# Phase 3

## Real MCP Runtime

Generate:

- executable MCP servers
- deployable runtimes
- auth-aware tools

---

# Phase 4

## Universal AI Interface Layer

Convert:

- websites
- SaaS platforms
- dashboards
- docs
- APIs

into AI-native tools.

---

# 19. Long-Term Vision

Repo2MCP evolves into:

## "The Universal Interface Layer Between AI Agents and Existing Software"

or

## "Infrastructure That Converts Software Into AI-Operable Systems"

---

# 20. Product Priorities

Focus heavily on:

- visual polish
- fast feedback loops
- architecture graph
- strong AI summaries
- believable tool generation
- clean UX

---

# 21. Success Criteria

The project succeeds if maintainers and users feel:

> “This AI system actually understood a software project.”

Reliable and explainable outputs are more important than unsupported assumptions.
