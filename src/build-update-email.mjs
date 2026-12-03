import { diffPackageVersions } from "./diff-packages.mjs";
import { resolveInstalledVersions } from "./resolve-installed-versions.mjs";
import { formatUpdateEmail } from "./format-update-email.mjs";

const PACKAGE_UPDATE_LABEL = "package-update";

export function buildUpdateEmail({ pullRequest, readSnapshot, clientName }) {
  const isPackageUpdate = pullRequest.labels.some((label) => label.name === PACKAGE_UPDATE_LABEL);
  if (!pullRequest.merged || !isPackageUpdate) return null;

  // Renovate mostly updates within a package.json range, so the range strings rarely change.
  // The lockfile's resolved versions are what changed and what the client needs to see.
  const base = readSnapshot(pullRequest.base.sha);
  const merge = readSnapshot(pullRequest.merge_commit_sha);
  const changes = diffPackageVersions(
    resolveInstalledVersions(base.pkg, base.lock),
    resolveInstalledVersions(merge.pkg, merge.lock),
  );
  if (changes.length === 0) return null;

  return formatUpdateEmail({ clientName, changes });
}
