import { globSync } from "node:fs";

const routeKey = path => path.replace(/\/$/, "").replace(/\[(\.\.\.)?[^\]]+\]/g, "[$1]") || "/";

// Existing projects can keep any file-based route, including a custom homepage or feed.
function projectPatterns(config) {
  const files = globSync("**/*.{astro,md,mdx,html,js,ts}", { cwd: new URL("pages/", config.srcDir) });
  const paths = files.map(file => "/" + file.replaceAll("\\", "/"))
    .filter(path => !path.includes("/_"))
    .map(path => path.replace(/\.[^.]+$/, "").replace(/\/index$/, "") || "/");
  return new Set([...paths, ...Object.keys(config.redirects)].map(routeKey));
}

export function registerRoutes({ config, injectRoute }, postBase) {
  const existing = projectPatterns(config);
  const routes = [
    [postBase, "layouts/Archive.astro"],
    [postBase + "[...slug]", "routes/Post.astro"],
    ["/404", "layouts/NotFound.astro"],
    ["/search.json", "lib/search.js"],
    ["/feed.xml", "routes/atom.js"],
    ["/rss.xml", "routes/rss.js"],
    ["/sitemap.xml", "routes/sitemap.js"],
    ["/assets/fontawesome/icons.svg", "lib/icons.js"],
  ];
  if (postBase !== "/") routes.push(["/", "layouts/Home.astro"]);

  for (const [pattern, file] of routes) {
    if (!existing.has(routeKey(pattern))) {
      injectRoute({ pattern: pattern.replace(/\/$/, "") || "/", entrypoint: new URL("./" + file, import.meta.url) });
    }
  }
}
