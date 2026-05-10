import { anakin } from "./anakin.client";

function extractUrls(payload: unknown): string[] {
  if (!payload) {
    return [];
  }

  if (Array.isArray(payload)) {
    return payload.filter((item): item is string => typeof item === "string");
  }

  if (typeof payload !== "object") {
    return [];
  }

  const record = payload as Record<string, unknown>;
  const candidates = [record.urls, record.links, record.data, record.results];

  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    if (Array.isArray(candidate)) {
      return candidate
        .map((item) => {
          if (typeof item === "string") {
            return item;
          }

          if (item && typeof item === "object") {
            const value = item as Record<string, unknown>;

            if (typeof value.url === "string") {
              return value.url;
            }

            if (typeof value.href === "string") {
              return value.href;
            }
          }

          return "";
        })
        .filter(Boolean);
    }
  }

  return [];
}

export async function discoverDocsUrls(docsUrl: string): Promise<string[]> {
  const response = await anakin.post("/map", {
    url: docsUrl,
  });

  return Array.from(
    new Set(
      extractUrls(response.data).filter((url) => /^https?:\/\//i.test(url)),
    ),
  );
}
