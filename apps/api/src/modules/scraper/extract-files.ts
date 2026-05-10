const IMPORTANT_PATTERNS = [
  "readme.md",
  "docs/",
  "examples/",
  "openapi",
  "swagger",
  "route",
  "api",
  "sdk",
  "snippet",
  "guide",
  "package.json",
  "src/app",
  "src/pages",
  "src/routes",
  ".md",
  ".mdx",
  ".yaml",
  ".yml",
  ".json",
  ".ts",
  ".js",
];

const SKIP_PATTERNS = [
  "node_modules/",
  ".next/",
  "dist/",
  "build/",
  "coverage/",
  ".git/",
  "pnpm-lock.yaml",
  "yarn.lock",
  "package-lock.json",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".svg",
  ".ico",
  ".mp4",
  ".zip",
  ".pdf",
];

export interface GitTreeNode {
  path: string;
  type?: string;
  size?: number;
}

function scorePath(path: string): number {
  const lowerPath = path.toLowerCase();

  return IMPORTANT_PATTERNS.reduce((acc, pattern) => {
    if (!lowerPath.includes(pattern)) {
      return acc;
    }

    if (pattern === "readme.md") {
      return acc + 20;
    }

    if (pattern.includes("openapi") || pattern.includes("swagger")) {
      return acc + 12;
    }

    if (pattern.includes("route") || pattern === "api") {
      return acc + 10;
    }

    if (pattern === "package.json") {
      return acc + 8;
    }

    if (pattern.startsWith(".")) {
      return acc + 3;
    }

    return acc + 5;
  }, 0);
}

export function filterImportantFiles(
  tree: GitTreeNode[],
  maxFiles = 220,
): GitTreeNode[] {
  const importantFiles = tree
    .filter((file) => file.type !== "tree")
    .filter((file) => {
      const lowerPath = file.path.toLowerCase();

      return !SKIP_PATTERNS.some((pattern) => lowerPath.includes(pattern));
    })
    .map((file) => ({
      ...file,
      _score: scorePath(file.path),
    }))
    .filter((file) => file._score > 0)
    .sort((a, b) => {
      if (b._score !== a._score) {
        return b._score - a._score;
      }

      return (a.size ?? 0) - (b.size ?? 0);
    })
    .slice(0, maxFiles)
    .map(({ _score, ...file }) => file);

  return importantFiles;
}
