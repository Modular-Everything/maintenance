import { test, expect } from "@playwright/test";
import { formatComment } from "./format-comment.mjs";

test("includes a checkmark for a passing smoke test and a cross for a failing one", () => {
  const body = formatComment({
    smokeTests: [
      { title: "page renders: Home (/)", status: "passed" },
      { title: "page renders: Contact (/contact)", status: "failed" },
    ],
    runUrl: "https://example.com/run/1",
  });

  expect(body).toContain("✅ page renders: Home (/)");
  expect(body).toContain("❌ page renders: Contact (/contact)");
});

test("includes a link to the full run", () => {
  const body = formatComment({ smokeTests: [], runUrl: "https://example.com/run/1" });
  expect(body).toContain("https://example.com/run/1");
});

test("always includes the marker comment used to find this comment again later", () => {
  const body = formatComment({ smokeTests: [], runUrl: "https://example.com/run/1" });
  expect(body).toContain("<!-- pr-smoke-test-report -->");
});
