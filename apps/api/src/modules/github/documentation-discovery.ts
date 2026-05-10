import { parseGitHubUrl } from "../../utils/github";

interface SourceFile {
  path: string;
  content: string;
}

export interface DocumentationDiscovery {
  docs: string[];
  apiReferences: string[];
  guides: string[];
  readmes: string[];
}

const URL_REGEX = /https?:\/\/[^\s)"'>]+/gi;

function extractUrls(content: string): string[] {
  return Array.from(content.matchAll(URL_REGEX)).map((match) => match[0]);
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values));
}

function categorizeUrls(urls: string[]) {
  const docs: string[] = [];
  const apiReferences: string[] = [];
  const guides: string[] = [];

  for (const url of urls) {
    const lower = url.toLowerCase();

    if (
      lower.includes("/api") ||
      lower.includes("/reference") ||
      lower.includes("openapi") ||
      lower.includes("swagger")
    ) {
      apiReferences.push(url);
    }

    if (
      lower.includes("/guide") ||
      lower.includes("/tutorial") ||
      lower.includes("quickstart")
    ) {
      guides.push(url);
    }

    if (
      lower.includes("/docs") ||
      lower.includes("documentation") ||
      lower.includes("readme")
    ) {
      docs.push(url);
    }
  }

  return {
    docs: unique(docs),
    apiReferences: unique(apiReferences),
    guides: unique(guides),
  };
}

function discoverFromPackageJson(files: SourceFile[]): string[] {
  const packageFile = files.find((file) => file.path === "package.json");

  if (!packageFile || typeof packageFile.content !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(packageFile.content) as Record<string, unknown>;
    const homepage = parsed.homepage;
    const docs = parsed.docs;

    return [homepage, docs].filter((value): value is string => {
      return typeof value === "string" && /^https?:\/\//i.test(value);
    });
  } catch {
    return [];
  }
}

function discoverFromMarkdown(files: SourceFile[]): string[] {
  return files
    .filter((file) => {
      const path = file.path.toLowerCase();

      return (
        path.endsWith(".md") ||
        path.endsWith(".mdx") ||
        path.includes("docs/") ||
        path.includes("guide") ||
        path.includes("readme")
      );
    })
    .slice(0, 80)
    .flatMap((file) => extractUrls(file.content))
    .filter((url) => /^https?:\/\//i.test(url));
}

export async function discoverDocumentationUrls(
  repoUrl: string,
  files: SourceFile[] = [],
): Promise<DocumentationDiscovery> {
  const { owner, repo } = parseGitHubUrl(repoUrl);

  const readmes = [
    `https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`,
    `https://raw.githubusercontent.com/${owner}/${repo}/master/README.md`,
  ];

  const discoveredUrls = unique([
    ...discoverFromMarkdown(files),
    ...discoverFromPackageJson(files),
  ]);

  const categorized = categorizeUrls(discoveredUrls);

  return {
    docs: categorized.docs,
    apiReferences: categorized.apiReferences,
    guides: categorized.guides,
    readmes,
  };
}
