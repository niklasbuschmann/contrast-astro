import { globSync } from "node:fs";
import { fileURLToPath } from "node:url";

const routeKey = path => path.replace(/\/$/, "").replace(/\[(\.\.\.)?[^\]]+\]/g, "[$1]") || "/";

// Existing projects can keep any file-based route, including a custom homepage or feed.
function projectPatterns(config) {
  const files = globSync("pages/**/*.{astro,md,mdx,html,js,ts}", { cwd: fileURLToPath(config.srcDir) });
  const paths = files.filter(file => !file.split(/[\\/]/).some(part => part.startsWith("_")))
    .map(file => file.replaceAll("\\", "/").slice("pages".length).replace(/\.[^.]+$/, "").replace(/\/index$/, "") || "/");
  return new Set([...paths, ...Object.keys(config.redirects)].map(routeKey));
}

export function registerRoutes({ config, injectRoute, command }, postBase) {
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
  if (postBase !== "/") {
    routes.push(["/", "layouts/Home.astro"]);
    routes.push([command === "dev" ? "/[...slug]" : "/[...slug]/index.html", "lib/legacy.js"]);
  }

  for (const [pattern, file] of routes) {
    const path = pattern.replace(/\/$/, "") || "/";
    if (!existing.has(routeKey(path))) {
      injectRoute({ pattern: path, entrypoint: new URL("./" + file, import.meta.url) });
    }
  }
}

export function normalizePostBase(value) {
  if (typeof value !== "string" || !/^\/(?:[\p{L}\p{N}._~-]+\/)*[\p{L}\p{N}._~-]*$/u.test(value)
      || value.split("/").some(segment => segment === "." || segment === "..")) {
    throw new TypeError('postBase must be an absolute URL path such as "/", "/blog/" or "/notes/articles/".');
  }
  return value.endsWith("/") ? value : value + "/";
}
