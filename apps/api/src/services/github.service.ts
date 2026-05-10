import axios from "axios";

import { env } from "../config/env";

const github = axios.create({
  baseURL: "https://api.github.com",
  headers: {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
  },
});

interface RepositoryInfo {
  default_branch: string;
}

export async function getRepositoryInfo(
  owner: string,
  repo: string,
): Promise<RepositoryInfo> {
  const repoData = await github.get(`/repos/${owner}/${repo}`);

  return repoData.data as RepositoryInfo;
}

export async function getRepoTreeWithMeta(owner: string, repo: string) {
  const repoInfo = await getRepositoryInfo(owner, repo);
  const branchRef = encodeURIComponent(repoInfo.default_branch);

  const branchData = await github.get(
    `/repos/${owner}/${repo}/git/trees/${branchRef}?recursive=1`,
  );

  return {
    defaultBranch: repoInfo.default_branch,
    tree: branchData.data.tree as any[],
  };
}

export async function getRepoTree(owner: string, repo: string) {
  const result = await getRepoTreeWithMeta(owner, repo);

  return result.tree;
}

export async function getRawFile(
  owner: string,
  repo: string,
  path: string,
  ref?: string,
) {
  const encodedPath = path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  const refs = ref ? [ref] : ["main", "master"];

  let lastError: unknown;

  for (const candidateRef of refs) {
    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${candidateRef}/${encodedPath}`;

    try {
      const res = await axios.get<string>(url, {
        responseType: "text",
        transformResponse: [(value) => value],
      });

      return res.data;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error("Unable to fetch raw file content");
}
