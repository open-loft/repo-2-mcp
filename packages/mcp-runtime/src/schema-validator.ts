import { z } from "zod";

import type { MCPToolParameters, MCPToolProperty } from "./types.js";

export type ZodShape = Record<string, z.ZodTypeAny>;

/**
 * Recursively converts a single JSON Schema property definition to a Zod schema.
 */
function propertyToZod(prop: MCPToolProperty): z.ZodTypeAny {
  switch (prop.type) {
    case "string":
      if (prop.enum && prop.enum.length > 0) {
        const [first, ...rest] = prop.enum as [string, ...string[]];
        return z.enum([first, ...rest]);
      }
      return z.string();

    case "integer":
      return z.number().int();

    case "number":
      return z.number();

    case "boolean":
      return z.boolean();

    case "array": {
      if (prop.items) {
        return z.array(propertyToZod(prop.items));
      }
      return z.array(z.unknown());
    }

    case "object": {
      if (prop.properties && Object.keys(prop.properties).length > 0) {
        const shape: ZodShape = {};
        for (const [key, childProp] of Object.entries(prop.properties)) {
          shape[key] = propertyToZod(childProp);
        }
        return z.object(shape);
      }
      return z.record(z.unknown());
    }

    case "null":
      return z.null();

    default:
      return z.unknown();
  }
}

/**
 * Converts a full MCPToolParameters JSON Schema block into a flat Zod shape
 * that can be passed directly to `server.tool()`.
 *
 * Only top-level properties are registered as the MCP shape; nested objects
 * are represented as Zod sub-schemas within those top-level keys.
 */
export function buildZodShape(
  parameters: MCPToolParameters | undefined,
): ZodShape {
  if (!parameters?.properties) {
    return {};
  }

  const required = new Set(parameters.required ?? []);
  const shape: ZodShape = {};

  for (const [key, prop] of Object.entries(parameters.properties)) {
    let schema = propertyToZod(prop);

    if (prop.description) {
      schema = schema.describe(prop.description);
    }

    // Make optional if not listed in required
    if (!required.has(key)) {
      schema = schema.optional();
    }

    shape[key] = schema;
  }

  return shape;
}
