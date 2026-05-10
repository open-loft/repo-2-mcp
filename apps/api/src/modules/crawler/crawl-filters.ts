/**
 * High-value documentation URL patterns
 * These indicate repository sections that are likely to contain
 * important information for MCP generation
 */
export const HIGH_VALUE_PATTERNS = [
  "/docs/api",
  "/docs/app",
  "/docs/pages",
  "/docs/reference",
  "/guide",
  "/tutorial",
  "/sdk",
  "/reference",
  "/api",
  "/endpoints",
  "/integration",
];

/**
 * Low-value documentation URL patterns
 * These are typically marketing or maintenance content with little
 * relevance for MCP tool generation
 */
export const LOW_VALUE_PATTERNS = [
  "/blog",
  "/pricing",
  "/careers",
  "/changelog",
  "/release-notes",
  "/marketing",
  "/sponsors",
  "/community",
  "/support",
  "/contact",
  "/about",
];

/**
 * Check if a URL contains high-value patterns
 */
export function isHighValueUrl(url: string): boolean {
  return HIGH_VALUE_PATTERNS.some((pattern) =>
    url.toLowerCase().includes(pattern.toLowerCase()),
  );
}

/**
 * Check if a URL contains low-value patterns
 */
export function isLowValueUrl(url: string): boolean {
  return LOW_VALUE_PATTERNS.some((pattern) =>
    url.toLowerCase().includes(pattern.toLowerCase()),
  );
}

/**
 * Filter out clearly non-useful URLs before crawling
 */
export function filterOutLowValueUrls(urls: string[]): string[] {
  return urls.filter((url) => !isLowValueUrl(url));
}
