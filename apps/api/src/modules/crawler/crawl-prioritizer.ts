import { isHighValueUrl, isLowValueUrl } from "./crawl-filters";

export interface ScoredUrl {
  url: string;
  score: number;
}

/**
 * Prioritize URLs by value, high-value patterns get top priority
 * Low-value patterns get filtered out completely
 */
export function prioritizeUrls(urls: string[], maxUrls: number = 15): string[] {
  const scored: ScoredUrl[] = urls
    .map((url) => {
      let score = 0;

      /**
       * High-value pattern bonus
       */
      if (isHighValueUrl(url)) {
        score += 100;
      }

      /**
       * API-specific signals
       */
      if (url.includes("/api")) {
        score += 80;
      }

      if (url.includes("/reference")) {
        score += 70;
      }

      /**
       * Documentation signals
       */
      if (url.includes("/guide")) {
        score += 60;
      }

      if (url.includes("/tutorial")) {
        score += 50;
      }

      if (url.includes("/docs")) {
        score += 40;
      }

      /**
       * Integration/SDK signals
       */
      if (url.includes("/integration")) {
        score += 65;
      }

      if (url.includes("/sdk")) {
        score += 60;
      }

      /**
       * Example/sample signals
       */
      if (url.includes("/example") || url.includes("/sample")) {
        score += 45;
      }

      /**
       * Low-value penalty
       */
      if (isLowValueUrl(url)) {
        score -= 1000; // Effectively filters out
      }

      /**
       * URL depth penalty (prefer shallower URLs)
       */
      const depth = (url.match(/\//g) || []).length;
      if (depth > 5) {
        score -= 10 * (depth - 5);
      }

      return { url, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxUrls);

  return scored.map((x) => x.url);
}

/**
 * Get crawl statistics for monitoring
 */
export function getCrawlStats(
  originalUrls: string[],
  prioritized: string[],
): {
  originalCount: number;
  prioritizedCount: number;
  reductionPercent: number;
} {
  return {
    originalCount: originalUrls.length,
    prioritizedCount: prioritized.length,
    reductionPercent: Math.round(
      ((originalUrls.length - prioritized.length) / originalUrls.length) * 100,
    ),
  };
}
