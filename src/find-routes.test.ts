import { test, expect } from "@playwright/test";
import { findRoutes } from "./find-routes.mjs";

const previewUrl = "https://preview.example.dev";

function fakeFetch(documents: Record<string, string>) {
  return async (url: string) => {
    if (!(url in documents)) throw new Error(`unexpected fetch: ${url}`);
    return documents[url];
  };
}

test("finds each page's path in a sitemap, whatever host the sitemap names", async () => {
  const fetchText = fakeFetch({
    "https://preview.example.dev/sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.example.com/</loc></url>
  <url><loc>https://www.example.com/work/st-pancras</loc><lastmod>2026-11-01</lastmod></url>
</urlset>`,
  });

  expect(await findRoutes({ previewUrl, sitemap: "/sitemap.xml", fetchText })).toEqual(["/", "/work/st-pancras"]);
});

test("follows a sitemap index to the sitemaps it lists, fetching each from the preview", async () => {
  const fetchText = fakeFetch({
    "https://preview.example.dev/sitemap-index.xml": `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>https://www.example.com/sitemap-0.xml</loc></sitemap>
  <sitemap><loc>https://www.example.com/sitemap-1.xml</loc></sitemap>
</sitemapindex>`,
    "https://preview.example.dev/sitemap-0.xml": `<urlset><url><loc>https://www.example.com/</loc></url></urlset>`,
    "https://preview.example.dev/sitemap-1.xml": `<urlset><url><loc>https://www.example.com/journal/a</loc></url></urlset>`,
  });

  expect(await findRoutes({ previewUrl, sitemap: "/sitemap-index.xml", fetchText })).toEqual(["/", "/journal/a"]);
});

test("takes a route list, one path per line, without fetching anything", async () => {
  const fetchText = fakeFetch({});

  expect(await findRoutes({ previewUrl, routes: "/\n  /contact \n\n/work\n", fetchText })).toEqual([
    "/",
    "/contact",
    "/work",
  ]);
});

test("visits each path once when a sitemap and a route list name it both", async () => {
  const fetchText = fakeFetch({
    "https://preview.example.dev/sitemap.xml": `<urlset><url><loc>https://www.example.com/</loc></url></urlset>`,
  });

  expect(await findRoutes({ previewUrl, sitemap: "/sitemap.xml", routes: "/\n/sanity/admin", fetchText })).toEqual([
    "/",
    "/sanity/admin",
  ]);
});
