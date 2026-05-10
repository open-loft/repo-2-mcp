import { scrapeRepository } from "./scrape-repository";

export async function scrapeDocs(repoUrl: string) {
  const files = await scrapeRepository(repoUrl);

  return files.filter((file) => {
    const path = file.path.toLowerCase();

    return (
      path.endsWith(".md") ||
      path.endsWith(".mdx") ||
      path.includes("docs/") ||
      path.includes("openapi") ||
      path.includes("swagger")
    );
  });
}
