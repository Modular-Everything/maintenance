import { test, expect } from "@playwright/test";
import { parseSmokeResults } from "./parse-playwright-results.mjs";

test("flattens specs from nested suites", () => {
  const fakeReport = {
    suites: [
      {
        title: "smoke.spec.ts",
        specs: [
          {
            title: "Sanity content API is reachable",
            tests: [{ results: [{ status: "passed" }] }],
          },
        ],
        suites: [
          {
            title: "nested describe",
            specs: [
              {
                title: "page renders: Home (/)",
                tests: [{ results: [{ status: "failed" }] }],
              },
            ],
            suites: [],
          },
        ],
      },
    ],
  };

  const result = parseSmokeResults(fakeReport);

  expect(result).toEqual([
    { title: "Sanity content API is reachable", status: "passed" },
    { title: "page renders: Home (/)", status: "failed" },
  ]);
});

test("returns an empty list for a report with no suites", () => {
  expect(parseSmokeResults({ suites: [] })).toEqual([]);
});
