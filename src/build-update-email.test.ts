import { test, expect } from "@playwright/test";
import { buildUpdateEmail } from "./build-update-email.mjs";

const base = {
  pkg: { dependencies: { astro: "^6.0.0" }, devDependencies: {} },
  lock: { packages: { "node_modules/astro": { version: "6.0.4" } } },
};
const merge = {
  pkg: { dependencies: { astro: "^6.0.0" }, devDependencies: {} },
  lock: { packages: { "node_modules/astro": { version: "6.1.9" } } },
};
const shas = { base: { sha: "base-sha" }, merge_commit_sha: "merge-sha" };
const labelledMergedPr = { ...shas, merged: true, labels: [{ name: "package-update" }] };

function snapshots(mergeSnapshot = merge) {
  return (sha: string) => (sha === "base-sha" ? base : mergeSnapshot);
}

test("a labelled, merged PR sends an email listing the old and new versions", () => {
  const email = buildUpdateEmail({ pullRequest: labelledMergedPr, readSnapshot: snapshots(), clientName: "Acme Co" });

  expect(email?.subject).toBe("Your Acme Co website has been updated");
  expect(email?.html).toContain("6.0.4");
  expect(email?.html).toContain("6.1.9");
});

test("an unlabelled, merged PR sends no email", () => {
  const pullRequest = { ...shas, merged: true, labels: [{ name: "dependencies" }] };

  expect(buildUpdateEmail({ pullRequest, readSnapshot: snapshots(), clientName: "Acme Co" })).toBeNull();
});

test("a labelled PR closed without merging sends no email", () => {
  const pullRequest = { ...shas, merged: false, labels: [{ name: "package-update" }] };

  expect(buildUpdateEmail({ pullRequest, readSnapshot: snapshots(), clientName: "Acme Co" })).toBeNull();
});

test("a change with no top-level version change sends no email", () => {
  const transitiveOnly = {
    pkg: base.pkg,
    lock: { packages: { ...base.lock.packages, "node_modules/some-transitive-dep": { version: "2.0.0" } } },
  };

  expect(
    buildUpdateEmail({ pullRequest: labelledMergedPr, readSnapshot: snapshots(transitiveOnly), clientName: "Acme Co" }),
  ).toBeNull();
});
