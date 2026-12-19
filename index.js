import fs from "node:fs";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { rewriteLinks, url } from "./src/site.js";

const name = "contrast-astro";
const exts = [".astro", ".js", ".ts", ".md", ".mdx"];

export function siteConfig({ postBase = "/", ...options } = {}) {
  if (typeof postBase !== "string" || !/^\/(?:(?!\.{1,2}(?:\/|$))[\p{L}\p{N}._~-]+\/?)*$/u.test(postBase)) {
    throw new TypeError('postBase must be an absolute URL path such as "/" or "/blog/".');
  }
  postBase = postBase.replace(/\/?$/, "/");
  return {
    title: "Contrast", description: "", author: "", lang: "en", postBase,
    style: "frame", dateFormat: { month: "long", day: "2-digit", year: "numeric" },
    navigation: [],
    external: [
      { title: "Toggle color scheme", action: "toggle" },
      { title: "Subscribe", url: "/feed.xml", icon: "rss" },
      { title: "Search posts", action: "search" },
    ],
    footer: [], ...options,
  };
}

export default function contrast(options) {
  const site = siteConfig(options);
  return { name, hooks: {
    "astro:routes:resolved"({ routes }) {
      site.routes = routes.filter(r => r.pathname).map(r => ({ route: r.pattern, type: r.type, prerender: r.isPrerendered }));
    },
    "astro:config:setup"({ config, injectRoute, updateConfig }) {
      const pages = new URL("./pages/", config.srcDir);
      const add = (pattern, file) => {
        const base = pattern === "/" ? "index" : pattern.slice(1);
        const exists = exts.some(e => fs.existsSync(new URL(base + e, pages)) || fs.existsSync(new URL(`${base}/index${e}`, pages)));
        if (!exists)
          injectRoute({ pattern, entrypoint: new URL("./src/" + file, import.meta.url) });
      };
      const rehypePlugins = [rehypeKatex];
      if (config.base !== "/")
        rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, config.base)));
      if (site.postBase !== "/")
        add("/", "Home.astro");
      add(site.postBase.slice(0, -1) || "/", "Archive.astro");
      add(site.postBase + "[...slug]", "Post.astro");
      add("/404", "NotFound.astro");
      add("/rss.xml", "feed.js");
      add("/feed.xml", "feed.js");
      add("/search.json", "search.js");
      add("/sitemap.xml", "sitemap.js");

      updateConfig({
        vite: { ssr: { noExternal: [name] }, plugins: [{ name, config: () => ({ define: { __CONTRAST_SITE__: JSON.stringify(site) } }) }] },
        markdown: { processor: unified({ remarkPlugins: [remarkMath], rehypePlugins }), shikiConfig: { theme: "github-dark" } },
      });
    },
  } };
}