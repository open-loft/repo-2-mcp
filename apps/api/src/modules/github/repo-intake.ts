import { getRepoTree, getRawFile } from "../../services/github.service";

import { parseGitHubUrl } from "../../utils/github";

export async function ingestRepository(repoUrl: string) {
  const { owner, repo } = parseGitHubUrl(repoUrl);

  const tree = await getRepoTree(owner, repo);

  const readmeNode = tree.find(
    (x: any) => x.path.toLowerCase() === "readme.md",
  );

  let readme = "";

  if (readmeNode) {
    readme = await getRawFile(owner, repo, readmeNode.path);
  }

  const packageNode = tree.find((x: any) => x.path === "package.json");

  let packageJson = null;

  if (packageNode) {
    const raw = await getRawFile(owner, repo, packageNode.path);

    packageJson = typeof raw === "string" ? JSON.parse(raw) : raw;
  }

  return {
    repoUrl,
    owner,
    repo,
    readme,
    packageJson,
    tree,
  };
}
