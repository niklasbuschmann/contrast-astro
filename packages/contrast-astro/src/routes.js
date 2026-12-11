import { globSync } from "node:fs";

const routeKey = path => path.replace(/\/$/, "").replace(/\[(\.\.\.)?[^\]]+\]/g, "[$1]") || "/";

// Existing projects can keep any file-based route, including a custom homepage or feed.
export function registerRoutes({ config, injectRoute }, postBase) {
  const cwd = new URL("pages/", config.srcDir);
  const pages = globSync("**/*.{astro,md,mdx,html,js,ts}", { cwd, exclude: ["**/_*"] })
    .map(file => ("/" + file.replaceAll("\\", "/")).replace(/(?:\/index)?\.[^.]+$/, ""));
  const existing = new Set(pages.concat(Object.keys(config.redirects)).map(routeKey));

  function add(pattern, file) {
    if (existing.has(routeKey(pattern))) return;
    injectRoute({ pattern: pattern.replace(/\/$/, "") || "/", entrypoint: new URL(file, import.meta.url) });
  }

  add(postBase, "layouts/Archive.astro");
  add(postBase + "[...slug]", "routes/Post.astro");
  add("/404", "layouts/NotFound.astro");
  add("/search.json", "lib/search.js");
  add("/feed.xml", "lib/feed.js");
  add("/rss.xml", "lib/feed.js");
  add("/sitemap.xml", "routes/sitemap.js");
  add("/assets/fontawesome/icons.svg", "lib/icons.js");
  if (postBase !== "/") add("/", "layouts/Home.astro");
}
