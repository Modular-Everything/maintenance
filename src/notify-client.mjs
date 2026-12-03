import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { buildUpdateEmail } from "./build-update-email.mjs";

const { CLIENT_NAME, CLIENT_EMAIL, FROM_EMAIL, RESEND_API_KEY, GITHUB_EVENT_PATH } = process.env;

if (!CLIENT_NAME || !CLIENT_EMAIL || !FROM_EMAIL || !RESEND_API_KEY || !GITHUB_EVENT_PATH) {
  throw new Error(
    "CLIENT_NAME, CLIENT_EMAIL, FROM_EMAIL, RESEND_API_KEY and GITHUB_EVENT_PATH environment variables are required",
  );
}

const pullRequest = JSON.parse(readFileSync(GITHUB_EVENT_PATH, "utf8")).pull_request;

function gitShow(sha, path) {
  return execFileSync("git", ["show", `${sha}:${path}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
}

// Only npm writes package-lock.json. Without one, versions fall back to the package.json ranges.
function readLock(sha) {
  try {
    return JSON.parse(gitShow(sha, "package-lock.json"));
  } catch {
    return null;
  }
}

function readSnapshot(sha) {
  return { pkg: JSON.parse(gitShow(sha, "package.json")), lock: readLock(sha) };
}

const email = buildUpdateEmail({ pullRequest, readSnapshot, clientName: CLIENT_NAME });

if (!email) {
  console.log("Not a merged package update with top-level version changes; no email sent.");
  process.exit(0);
}

const response = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${RESEND_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ from: FROM_EMAIL, to: CLIENT_EMAIL, subject: email.subject, html: email.html }),
});

if (!response.ok) {
  throw new Error(`Failed to send client update email: ${response.status} ${await response.text()}`);
}

console.log(`Client update email sent to ${CLIENT_EMAIL}.`);
