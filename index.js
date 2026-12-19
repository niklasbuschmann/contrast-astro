import fs from "node:fs";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { rewriteLinks, url } from "./src/links.js";
import { siteConfig } from "./src/config.js";

const name = "contrast-astro";

export default function contrast(options) {
  const site = siteConfig(options);
  const config = () => ({ define: { __CONTRAST_SITE__: JSON.stringify(site) } });
  const vite = { ssr: { noExternal: [name] }, plugins: [{ name, config }] };
  return { name, hooks: {
    "astro:routes:resolved"({ routes }) {
      site.routes = routes.filter(r => r.pathname).map(r => ({ route: r.pattern, type: r.type, prerender: r.isPrerendered }));
    },
    "astro:config:setup"(ctx) {
      const rehypePlugins = [rehypeKatex];
      const pagesDir = new URL("./pages/", ctx.config.srcDir);
      const exts = [".astro", ".js", ".ts", ".md", ".mdx"];
      const add = (pattern, file) => {
        const base = pattern === "/" ? "index" : pattern.slice(1);
        const exists = exts.some(ext => fs.existsSync(new URL(base + ext, pagesDir)) || fs.existsSync(new URL(base + "/index" + ext, pagesDir)));
        if (!exists) ctx.injectRoute({ pattern, entrypoint: new URL("./src/" + file, import.meta.url) });
      };
      if (site.postBase !== "/") {
        add("/", "Home.astro");
        rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, site.postBase)));
      }
      add(site.postBase.slice(0, -1) || "/", "Archive.astro");
      add(site.postBase + "[...slug]", "Post.astro");
      add("/404", "NotFound.astro");
      add("/rss.xml", "feed.js");
      add("/feed.xml", "feed.js");
      add("/search.json", "search.js");
      add("/sitemap.xml", "sitemap.js");
      const markdown = { processor: unified({ remarkPlugins: [remarkMath], rehypePlugins }), shikiConfig: { theme: "github-dark" } };
      ctx.updateConfig({ vite, markdown });
    },
  } };
}
