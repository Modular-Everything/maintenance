import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readSnapshot } from "./read-snapshot.mjs";

let repo: string;

function git(...args: string[]) {
  return execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
}

function commit(files: Record<string, string>) {
  for (const [name, content] of Object.entries(files)) writeFileSync(join(repo, name), content);
  git("add", "-A");
  git("-c", "user.name=test", "-c", "user.email=test@example.com", "commit", "-q", "-m", "snapshot");
  return git("rev-parse", "HEAD");
}

const pkg = JSON.stringify({ dependencies: { astro: "^6.0.0" } });

test.beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), "read-snapshot-"));
  git("init", "-q");
});

test.afterEach(() => rmSync(repo, { recursive: true, force: true }));

test("reads a lockfile larger than 1 MiB", () => {
  const padding = Object.fromEntries(
    Array.from({ length: 40000 }, (_, i) => [`node_modules/pad-${i}`, { version: "1.0.0" }]),
  );
  const lock = JSON.stringify({ packages: { ...padding, "node_modules/astro": { version: "6.1.9" } } });
  expect(lock.length).toBeGreaterThan(1024 * 1024);

  const sha = commit({ "package.json": pkg, "package-lock.json": lock });

  expect(readSnapshot(sha, repo).lock.packages["node_modules/astro"].version).toBe("6.1.9");
});

test("a commit with no lockfile has a null lock", () => {
  const sha = commit({ "package.json": pkg });

  expect(readSnapshot(sha, repo)).toEqual({ pkg: JSON.parse(pkg), lock: null });
});

test("an unreadable lockfile fails instead of falling back to the ranges", () => {
  const sha = commit({ "package.json": pkg, "package-lock.json": "{ not json" });

  expect(() => readSnapshot(sha, repo)).toThrow();
});
