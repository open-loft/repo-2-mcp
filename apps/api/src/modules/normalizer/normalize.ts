import { NormalizedChunk, RepoChunkType } from "../../types/analysis.types";

import { chunkMarkdown } from "./chunk";
import { normalizeMarkdown } from "./markdown";

interface SourceFile {
  path: string;
  content: string;
}

function detectChunkType(path: string): RepoChunkType {
  const normalizedPath = path.toLowerCase();

  if (normalizedPath.includes("route") || normalizedPath.includes("routes/")) {
    return "route";
  }

  if (
    normalizedPath.includes("openapi") ||
    normalizedPath.includes("swagger")
  ) {
    return "api";
  }

  if (
    normalizedPath.includes("example") ||
    normalizedPath.includes("samples")
  ) {
    return "example";
  }

  if (
    normalizedPath.includes("workflow") ||
    normalizedPath.includes("pipeline")
  ) {
    return "workflow";
  }

  if (normalizedPath.endsWith(".md") || normalizedPath.endsWith(".mdx")) {
    return "documentation";
  }

  return "code";
}

export function normalizeRepositoryContent(
  files: SourceFile[],
): NormalizedChunk[] {
  return files.flatMap((file) => {
    const normalizedContent = normalizeMarkdown(file.content);
    const chunks = chunkMarkdown(normalizedContent);
    const chunkType = detectChunkType(file.path);

    return chunks.map((chunk, index) => ({
      id: `${file.path}-${index}`,
      path: file.path,
      type: chunkType,
      content: chunk,
    }));
  });
}
