function locs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1]);
}

// A sitemap names the production host, so every path is fetched and visited on the preview.
async function pathsInSitemap(sitemapPath, previewUrl, fetchText) {
  const xml = await fetchText(new URL(sitemapPath, previewUrl).toString());
  const paths = locs(xml).map((loc) => new URL(loc, previewUrl).pathname);

  if (!/<sitemapindex[\s>]/.test(xml)) return paths;

  const nested = await Promise.all(paths.map((path) => pathsInSitemap(path, previewUrl, fetchText)));
  return nested.flat();
}

export async function findRoutes({ previewUrl, sitemap, routes = "", fetchText }) {
  const fromSitemap = sitemap ? await pathsInSitemap(new URL(sitemap, previewUrl).pathname, previewUrl, fetchText) : [];
  const fromList = routes
    .split("\n")
    .map((route) => route.trim())
    .filter(Boolean);

  return [...new Set([...fromSitemap, ...fromList])];
}
