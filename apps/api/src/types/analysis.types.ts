export interface RepoFile {
  path: string;
  content: string;
}

export type RepoChunkType =
  | "route"
  | "api"
  | "example"
  | "documentation"
  | "workflow"
  | "code";

export interface NormalizedChunk {
  id: string;
  path: string;
  type: RepoChunkType;
  content: string;
}

export interface RepoContext {
  repoUrl: string;
  owner: string;
  repo: string;

  readme?: string;

  packageJson?: any;

  docs: RepoFile[];

  routes: RepoFile[];

  examples: RepoFile[];

  openapi?: string;
}

export interface AnalysisResult {
  summary: string;

  entities: {
    name: string;
    description: string;
  }[];

  tools: {
    name: string;
    description: string;
    parameters?: Record<string, any>;
  }[];

  workflows: string[];

  architecture: {
    nodes: any[];
    edges: any[];
  };

  mcp: any;
}

export interface RepositoryOverview {
  summary: string;
  domain: string;
  capabilities: string[];
  frameworks: string[];
  stack: string[];
}

export interface ExtractedEntity {
  name: string;
  description: string;
  confidence?: number;
  sources?: string[];
}

export interface EntityExtractionResult {
  entities: ExtractedEntity[];
}

export interface InferredTool {
  name: string;
  description: string;
  parameters?: Record<string, unknown>;
  confidence?: number;
  sources?: string[];
}

export interface ToolInferenceResult {
  tools: InferredTool[];
}

export interface Workflow {
  name: string;
  description: string;
  steps: string[];
  sources?: string[];
}

export interface WorkflowExtractionResult {
  workflows: Workflow[];
}

export interface ArchitectureNode {
  id: string;
  type: string;
  label: string;
  sources?: string[];
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  type: string;
}

export interface ArchitectureResult {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export interface MCPGenerationResult {
  tools: unknown[];
}

export interface PipelineResult {
  overview: RepositoryOverview;
  entities: EntityExtractionResult;
  tools: ToolInferenceResult;
  workflows: WorkflowExtractionResult;
  architecture: ArchitectureResult;
  mcp: MCPGenerationResult;
  metadata: {
    scrapedFiles: number;
    chunkCount: number;
    repositoryChunkCount?: number;
    documentationChunkCount?: number;
    discoveredDocumentationUrls?: number;
    mappedDocumentationUrls?: number;
    crawledDocumentationPages?: number;
    ingestionErrors?: string[];
    parallelStageMetadata?: {
      entityChunkCount: number;
      toolChunkCount: number;
      workflowChunkCount: number;
      architectureChunkCount: number;
      overviewChunkCount: number;
    };
  };
}
