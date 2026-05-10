import pLimit from "p-limit";

import { logger } from "../../config/logger";
import { getRawFile, getRepoTreeWithMeta } from "../../services/github.service";
import { parseGitHubUrl } from "../../utils/github";

import { filterImportantFiles } from "./extract-files";

export interface ScrapedFile {
  path: string;
  content: string;
}

const limit = pLimit(12);
const MAX_FILE_BYTES = 250_000;

async function fetchWithFallbackRefs(
  owner: string,
  repo: string,
  path: string,
  defaultBranch: string,
): Promise<string> {
  const refs = [defaultBranch, "main", "master"];
  const uniqueRefs = Array.from(new Set(refs.filter(Boolean)));

  let lastError: unknown;

  for (const ref of uniqueRefs) {
    try {
      return await getRawFile(owner, repo, path, ref);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error(`Unable to fetch file ${path}`);
}

export async function scrapeRepository(
  repoUrl: string,
): Promise<ScrapedFile[]> {
  const { owner, repo } = parseGitHubUrl(repoUrl);
  const { tree, defaultBranch } = await getRepoTreeWithMeta(owner, repo);

  const importantFiles = filterImportantFiles(tree).filter((file) => {
    if (!file.size) {
      return true;
    }

    return file.size <= MAX_FILE_BYTES;
  });

  const contents = await Promise.all(
    importantFiles.map((file) =>
      limit(async () => {
        try {
          const content = await fetchWithFallbackRefs(
            owner,
            repo,
            file.path,
            defaultBranch,
          );

          if (typeof content !== "string") {
            return {
              path: file.path,
              content: JSON.stringify(content),
            };
          }

          return {
            path: file.path,
            content,
          };
        } catch (error) {
          logger.debug(
            { error, path: file.path },
            "Skipping file during scrape",
          );

          return null;
        }
      }),
    ),
  );

  return contents.filter((item): item is ScrapedFile => item !== null);
}
