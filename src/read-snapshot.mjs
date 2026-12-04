import { execFileSync } from "node:child_process";

function git(args, cwd) {
  // A lockfile can pass execFileSync's default 1 MiB output buffer.
  return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: Infinity, stdio: ["ignore", "pipe", "pipe"] });
}

function fileExists(sha, path, cwd) {
  try {
    execFileSync("git", ["cat-file", "-e", `${sha}:${path}`], { cwd, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// Only npm writes package-lock.json. Without one, versions fall back to the package.json ranges.
function readLock(sha, cwd) {
  if (!fileExists(sha, "package-lock.json", cwd)) return null;
  return JSON.parse(git(["show", `${sha}:package-lock.json`], cwd));
}

export function readSnapshot(sha, cwd) {
  return { pkg: JSON.parse(git(["show", `${sha}:package.json`], cwd)), lock: readLock(sha, cwd) };
}
