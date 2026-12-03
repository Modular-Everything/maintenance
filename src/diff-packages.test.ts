import { test, expect } from "@playwright/test";
import { diffPackageVersions } from "./diff-packages.mjs";

test("includes a package whose version changed", () => {
  const base = { dependencies: { astro: "^6.0.0" }, devDependencies: {} };
  const head = { dependencies: { astro: "^6.1.9" }, devDependencies: {} };

  expect(diffPackageVersions(base, head)).toEqual([{ name: "astro", from: "^6.0.0", to: "^6.1.9" }]);
});

test("excludes a package whose version did not change", () => {
  const base = { dependencies: { astro: "^6.1.9" }, devDependencies: {} };
  const head = { dependencies: { astro: "^6.1.9" }, devDependencies: {} };

  expect(diffPackageVersions(base, head)).toEqual([]);
});

test("marks a newly added package with a — previous version", () => {
  const base = { dependencies: {}, devDependencies: {} };
  const head = { dependencies: { astro: "^6.1.9" }, devDependencies: {} };

  expect(diffPackageVersions(base, head)).toEqual([{ name: "astro", from: "—", to: "^6.1.9" }]);
});

test("marks a removed package with a — new version", () => {
  const base = { dependencies: { astro: "^6.1.9" }, devDependencies: {} };
  const head = { dependencies: {}, devDependencies: {} };

  expect(diffPackageVersions(base, head)).toEqual([{ name: "astro", from: "^6.1.9", to: "—" }]);
});

test("covers devDependencies as well as dependencies", () => {
  const base = { dependencies: {}, devDependencies: { typescript: "^5.9.0" } };
  const head = { dependencies: {}, devDependencies: { typescript: "^5.9.3" } };

  expect(diffPackageVersions(base, head)).toEqual([{ name: "typescript", from: "^5.9.0", to: "^5.9.3" }]);
});

test("sorts changes alphabetically by package name", () => {
  const base = { dependencies: { zeta: "1.0.0", alpha: "1.0.0" }, devDependencies: {} };
  const head = { dependencies: { zeta: "2.0.0", alpha: "2.0.0" }, devDependencies: {} };

  expect(diffPackageVersions(base, head).map((c) => c.name)).toEqual(["alpha", "zeta"]);
});

test("reports a change in dependencies even when the same package name is unchanged in devDependencies", () => {
  const base = { dependencies: { a: "1.0.0" }, devDependencies: { a: "1.0.0" } };
  const head = { dependencies: { a: "2.0.0" }, devDependencies: { a: "1.0.0" } };

  expect(diffPackageVersions(base, head)).toEqual([{ name: "a", from: "1.0.0", to: "2.0.0" }]);
});
