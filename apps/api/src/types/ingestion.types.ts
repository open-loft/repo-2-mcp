export type SourceType =
  | "readme"
  | "documentation"
  | "api-reference"
  | "sdk-example"
  | "guide"
  | "tutorial"
  | "repository-file";

export type ChunkType =
  | "route"
  | "workflow"
  | "api"
  | "guide"
  | "example"
  | "config"
  | "architecture";

export interface RawDocument {
  url: string;
  title?: string;
  markdown: string;
  html?: string;
  sourceType: SourceType;
  metadata?: Record<string, unknown>;
}

export interface IngestionChunk {
  id: string;
  type: ChunkType;
  title?: string;
  content: string;
  sourceUrl: string;
  semanticTags: string[];
  metadata?: Record<string, unknown>;
}
