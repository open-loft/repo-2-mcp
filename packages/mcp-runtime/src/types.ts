/**
 * Shared types for the MCP Runtime Adapter.
 * These mirror the shape produced by the API's generateMCP stage.
 */

export type JSONSchemaType =
  | "string"
  | "integer"
  | "number"
  | "boolean"
  | "object"
  | "array"
  | "null";

export interface MCPToolProperty {
  type: JSONSchemaType;
  description?: string;
  /** For object types */
  properties?: Record<string, MCPToolProperty>;
  required?: string[];
  /** For array types */
  items?: MCPToolProperty;
  /** For string enums */
  enum?: string[];
}

export interface MCPToolParameters {
  type: "object";
  properties?: Record<string, MCPToolProperty>;
  required?: string[];
}

export interface MCPTool {
  name: string;
  description: string;
  parameters?: MCPToolParameters;
}

export interface GeneratedToolsFile {
  tools: MCPTool[];
  metadata?: {
    repoUrl?: string;
    generatedAt?: string;
    version?: string;
  };
}

export interface ToolExecutionResult {
  success: boolean;
  tool: string;
  receivedArgs: Record<string, unknown>;
  execution: string;
  timestamp: string;
}
