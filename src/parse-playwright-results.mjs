export function flattenSpecs(suite, results = []) {
  for (const spec of suite.specs ?? []) {
    const lastResult = spec.tests?.[0]?.results?.at(-1);
    results.push({
      title: spec.title,
      status: lastResult?.status ?? "unknown",
    });
  }
  for (const child of suite.suites ?? []) {
    flattenSpecs(child, results);
  }
  return results;
}

export function parseSmokeResults(reportJson) {
  const results = [];
  for (const suite of reportJson.suites ?? []) {
    flattenSpecs(suite, results);
  }
  return results;
}
