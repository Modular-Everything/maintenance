const MARKER = "<!-- pr-smoke-test-report -->";

export function formatComment({ smokeTests, runUrl }) {
  const lines = [MARKER, "## PR Smoke Test Report", ""];

  if (smokeTests.length === 0) {
    lines.push("_No smoke test results found._");
  } else {
    for (const t of smokeTests) {
      const icon = t.status === "passed" ? "✅" : "❌";
      lines.push(`- ${icon} ${t.title}`);
    }
  }

  lines.push("", `Full run: ${runUrl}`);

  return lines.join("\n");
}
