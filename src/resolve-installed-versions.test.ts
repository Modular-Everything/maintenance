import { test, expect } from "@playwright/test";
import { resolveInstalledVersions } from "./resolve-installed-versions.mjs";

test("resolves a dependency's version from the lockfile's node_modules entry, not its package.json range", () => {
  const pkg = { dependencies: { astro: "^6.0.0" }, devDependencies: {} };
  const lock = { packages: { "node_modules/astro": { version: "6.0.4" } } };

  expect(resolveInstalledVersions(pkg, lock)).toEqual({
    dependencies: { astro: "6.0.4" },
    devDependencies: {},
  });
});

test("resolves devDependencies the same way as dependencies", () => {
  const pkg = { dependencies: {}, devDependencies: { typescript: "^5.9.0" } };
  const lock = { packages: { "node_modules/typescript": { version: "5.9.2" } } };

  expect(resolveInstalledVersions(pkg, lock)).toEqual({
    dependencies: {},
    devDependencies: { typescript: "5.9.2" },
  });
});

test("falls back to the package.json range when the lockfile has no entry for that name", () => {
  const pkg = { dependencies: { astro: "^6.0.0" }, devDependencies: {} };
  const lock = { packages: {} };

  expect(resolveInstalledVersions(pkg, lock)).toEqual({
    dependencies: { astro: "^6.0.0" },
    devDependencies: {},
  });
});

test("only resolves names present in package.json, ignoring unrelated lockfile entries", () => {
  const pkg = { dependencies: { astro: "^6.0.0" }, devDependencies: {} };
  const lock = {
    packages: {
      "node_modules/astro": { version: "6.0.4" },
      "node_modules/some-transitive-dep": { version: "1.0.0" },
    },
  };

  expect(resolveInstalledVersions(pkg, lock)).toEqual({
    dependencies: { astro: "6.0.4" },
    devDependencies: {},
  });
});
