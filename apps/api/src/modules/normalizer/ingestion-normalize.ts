import { randomUUID } from "crypto";

import {
  ChunkType,
  IngestionChunk,
  RawDocument,
  SourceType,
} from "../../types/ingestion.types";

interface CrawledPage {
  url?: unknown;
  title?: unknown;
  markdown?: unknown;
  html?: unknown;
  status?: unknown;
  durationMs?: unknown;
}

function classifySourceType(url: string): SourceType {
  const lower = url.toLowerCase();

  if (lower.includes("readme")) {
    return "readme";
  }

  if (lower.includes("/api") || lower.includes("/reference")) {
    return "api-reference";
  }

  if (lower.includes("/guide")) {
    return "guide";
  }

  if (lower.includes("/tutorial")) {
    return "tutorial";
  }

  if (lower.includes("/example") || lower.includes("/sdk")) {
    return "sdk-example";
  }

  return "documentation";
}

function splitMarkdownIntoSections(markdown: string) {
  const parts = markdown
    .split(/\n(?=#{1,6}\s)/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return [];
  }

  if (parts.length === 1) {
    return [
      {
        title: "",
        content: parts[0],
      },
    ];
  }

  return parts.map((section) => {
    const lines = section.split("\n");
    const title = lines[0].replace(/^#{1,6}\s*/, "").trim();

    return {
      title,
      content: lines.slice(1).join("\n").trim(),
    };
  });
}

function inferChunkType(url: string, title: string): ChunkType {
  const lower = `${url} ${title}`.toLowerCase();

  if (lower.includes("api") || lower.includes("reference")) {
    return "api";
  }

  if (lower.includes("workflow") || lower.includes("lifecycle")) {
    return "workflow";
  }

  if (lower.includes("architecture") || lower.includes("infra")) {
    return "architecture";
  }

  if (lower.includes("config") || lower.includes("environment")) {
    return "config";
  }

  if (
    lower.includes("example") ||
    lower.includes("sample") ||
    lower.includes("sdk")
  ) {
    return "example";
  }

  if (lower.includes("route")) {
    return "route";
  }

  return "guide";
}

function buildTags(url: string, content: string): string[] {
  const tags: string[] = [];
  const lowerUrl = url.toLowerCase();
  const lowerContent = content.toLowerCase();

  if (lowerUrl.includes("/api") || lowerUrl.includes("/reference")) {
    tags.push("api");
  }

  if (
    lowerContent.includes(" post ") ||
    lowerContent.includes(" get ") ||
    lowerContent.includes(" put ") ||
    lowerContent.includes(" delete ")
  ) {
    tags.push("rest");
  }

  if (lowerContent.includes("auth") || lowerContent.includes("token")) {
    tags.push("auth");
  }

  return Array.from(new Set(tags));
}

export function normalizeCrawledPages(pages: unknown[]): RawDocument[] {
  return pages
    .map((page) => page as CrawledPage)
    .filter((page) => typeof page?.url === "string")
    .filter((page) => typeof page?.markdown === "string")
    .filter((page) => {
      if (typeof page.status !== "string") {
        return true;
      }

      return page.status.toLowerCase() === "completed";
    })
    .map((page) => {
      const url = page.url as string;
      const markdown = page.markdown as string;

      return {
        url,
        title: typeof page.title === "string" ? page.title : undefined,
        markdown,
        html: typeof page.html === "string" ? page.html : undefined,
        sourceType: classifySourceType(url),
        metadata: {
          durationMs:
            typeof page.durationMs === "number" ? page.durationMs : undefined,
        },
      };
    });
}

export function chunkDocuments(docs: RawDocument[]): IngestionChunk[] {
  const chunks: IngestionChunk[] = [];

  for (const doc of docs) {
    const sections = splitMarkdownIntoSections(doc.markdown);

    for (const section of sections) {
      const content = section.content.trim();

      if (!content) {
        continue;
      }

      chunks.push({
        id: randomUUID(),
        type: inferChunkType(doc.url, section.title),
        title: section.title,
        content,
        sourceUrl: doc.url,
        semanticTags: buildTags(doc.url, content),
        metadata: {
          sourceType: doc.sourceType,
        },
      });
    }
  }

  return chunks;
}
