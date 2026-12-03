import fs from "node:fs";
import path from "node:path";
import { parseSmokeResults } from "./parse-playwright-results.mjs";
import { formatComment } from "./format-comment.mjs";

const {
  GITHUB_TOKEN,
  GITHUB_REPOSITORY,
  GITHUB_API_URL = "https://api.github.com",
  GITHUB_SERVER_URL,
  GITHUB_RUN_ID,
  PR_NUMBER,
} = process.env;

if (!GITHUB_TOKEN || !GITHUB_REPOSITORY || !PR_NUMBER) {
  throw new Error("GITHUB_TOKEN, GITHUB_REPOSITORY and PR_NUMBER environment variables are required");
}

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

const smokeReport = readJson(path.join("test-results", "smoke-results.json"), { suites: [] });
const smokeTests = parseSmokeResults(smokeReport);

const runUrl = `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`;
const body = formatComment({ smokeTests, runUrl });

const apiBase = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}`;
const headers = {
  Authorization: `Bearer ${GITHUB_TOKEN}`,
  Accept: "application/vnd.github+json",
  "Content-Type": "application/json",
};

const commentsResponse = await fetch(`${apiBase}/issues/${PR_NUMBER}/comments?per_page=100`, { headers });
if (!commentsResponse.ok) {
  throw new Error(`Failed to list PR comments: ${commentsResponse.status} ${await commentsResponse.text()}`);
}
const comments = await commentsResponse.json();
const existing = comments.find((comment) => comment.body?.includes("<!-- pr-smoke-test-report -->"));

const upsertResponse = existing
  ? await fetch(`${apiBase}/issues/comments/${existing.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ body }),
    })
  : await fetch(`${apiBase}/issues/${PR_NUMBER}/comments`, {
      method: "POST",
      headers,
      body: JSON.stringify({ body }),
    });

if (!upsertResponse.ok) {
  throw new Error(`Failed to post PR comment: ${upsertResponse.status} ${await upsertResponse.text()}`);
}

console.log(existing ? "Updated existing PR comment." : "Created new PR comment.");
