import { globSync } from "node:fs";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { rewriteLinks, url } from "./src/links.js";
import { siteConfig } from "./src/config.js";

function register({ config, injectRoute }, base) {
  const cwd = new URL("pages/", config.srcDir);
  const files = globSync("**/*.{astro,md,mdx,html,js,ts}", { cwd, exclude: ["**/_*"] });
  const pages = files.map(f => ("/" + f.replaceAll("\\", "/")).replace(/(?:\/index)?\.[^.]+$/, ""));
  const key = path => path.replace(/\/$/, "").replace(/\[(\.\.\.)?[^\]]+\]/g, "[$1]");
  const owned = new Set(pages.concat(Object.keys(config.redirects)).map(key));
  const paths = {
    "/": "Home.astro", [base.slice(0, -1) || "/"]: "Archive.astro",
    [base + "[...slug]"]: "Post.astro", "/404": "NotFound.astro",
    "/rss.xml": "feed.js", "/feed.xml": "feed.js", "/search.json": "search.js", "/sitemap.xml": "sitemap.js",
    "/assets/fontawesome/icons.svg": "icons.js",
  };
  for (const [pattern, file] of Object.entries(paths)) {
    if (!owned.has(key(pattern))) injectRoute({ pattern, entrypoint: new URL("./src/" + file, import.meta.url) });
  }
}

function pre(node) {
  if (this.options.meta?.__raw?.split(/\s+/).includes("linenos")) node.properties["data-line-numbers"] = "";
}

export default function contrast(options) {
  const site = siteConfig(options);
  const name = "contrast-astro";
  const config = () => ({ define: { __CONTRAST_SITE__: JSON.stringify(site) } });
  const vite = { ssr: { noExternal: [name] }, plugins: [{ name, config }] };
  return { name, hooks: {
    "astro:routes:resolved"({ routes }) {
      site.routes = routes.filter(r => r.pathname).map(r => ({ route: r.pattern, type: r.type, prerender: r.isPrerendered }));
    },
    "astro:config:setup"(ctx) {
      register(ctx, site.postBase);
      const { base } = ctx.config;
      const rehypePlugins = [rehypeKatex];
      if (base !== "/") rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, base)));
      const processor = unified({ remarkPlugins: [remarkMath], rehypePlugins });
      const shikiConfig = { theme: "github-dark", transformers: [{ pre }] };
      ctx.updateConfig({ vite, markdown: { processor, shikiConfig } });
    },
  } };
}
