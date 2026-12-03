import { test, expect } from "@playwright/test";
import { findRoutes } from "./find-routes.mjs";

const { PREVIEW_URL, SMOKE_SITEMAP, SMOKE_ROUTES, VERCEL_AUTOMATION_BYPASS_SECRET } = process.env;

if (!PREVIEW_URL) {
  throw new Error("PREVIEW_URL environment variable is required to run smoke tests");
}

async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: VERCEL_AUTOMATION_BYPASS_SECRET ? { "x-vercel-protection-bypass": VERCEL_AUTOMATION_BYPASS_SECRET } : {},
  });
  if (!response.ok) throw new Error(`fetching ${url} returned ${response.status}`);
  return response.text();
}

const routes = await findRoutes({ previewUrl: PREVIEW_URL, sitemap: SMOKE_SITEMAP, routes: SMOKE_ROUTES, fetchText });

if (routes.length === 0) {
  throw new Error("No routes to smoke test: set a sitemap, a route list, or both");
}

for (const path of routes) {
  test(`page renders: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    const response = await page.goto(new URL(path, PREVIEW_URL).toString());

    expect(response?.ok(), `expected a 2xx response for ${path}`).toBeTruthy();
    expect(errors, `uncaught page errors on ${path}: ${errors.join(", ")}`).toHaveLength(0);

    const title = await page.title();
    expect(title.trim().length, `page title was empty on ${path}`).toBeGreaterThan(0);

    // textContent, not innerText: some sites keep content hidden behind an intro animation,
    // and the check is that content reached the DOM, not that the animation has played.
    const bodyText = (await page.locator("body").textContent()) ?? "";
    expect(bodyText.trim().length, `page body had almost no text on ${path}`).toBeGreaterThan(40);
  });
}
