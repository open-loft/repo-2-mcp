Based on the Repo2MCP design document, here's the overall tech stack:

## **Frontend**
- **Framework**: Next.js + React + TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **Visualization**: React Flow
- **Code Editor**: Monaco Editor

## **Backend API**
- **Framework**: Fastify + TypeScript
- **Job Queue**: BullMQ
- **Cache/Queue**: Redis

## **Data Layer**
- **Database**: Mongodb
- **Cache**: Redis

## **Scraping & Content Processing**
- **Scraper**: Anakin Universal Scraper
- **Content Normalization**: Custom pipeline

## **Intelligence Layer**
- **LLM Integration**: Openrouter (supports multiple LLM providers)
- **Structured Output**: JSON schema validation

## **Observability**
- **Logging**: Pino
- **Distributed Tracing**: OpenTelemetry (optional)

## **Deployment**
- **Frontend**: Vercel
- **Backend**: Railway / Render / VM
- **Redis**: Upstash (managed Redis)

This stack prioritizes developer experience, fast iteration, and scalability for long-term open-source maintenance, with optional components for Phase 2+ enhancements.