import path from "node:path";
import { defineConfig, type Project } from "@playwright/test";

// Vercel Deployment Protection 401s anonymous requests; this header is Vercel's documented
// bypass for automated testing.
const extraHTTPHeaders = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  ? {
      "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
      "x-vercel-set-bypass-cookie": "true",
    }
  : undefined;

const projects: Project[] = [
  { name: "unit", testDir: "./src", testMatch: "*.test.ts" },
  { name: "smoke", testDir: "./src", testMatch: "smoke.spec.ts", use: { extraHTTPHeaders } },
];

if (process.env.SMOKE_EXTRA_SPECS) {
  projects.push({
    name: "extras",
    testDir: path.resolve(process.env.SMOKE_EXTRA_SPECS),
    testMatch: "*.spec.ts",
    use: { extraHTTPHeaders },
  });
}

export default defineConfig({
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["json", { outputFile: "test-results/smoke-results.json" }]],
  projects,
});
