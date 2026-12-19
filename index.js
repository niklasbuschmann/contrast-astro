import fs from "node:fs";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { rewriteLinks, url } from "./src/url.js";

const name = "contrast-astro";
const exts = [".astro", ".js", ".ts", ".md", ".mdx"];

const defaultConfig = {
  title: "Contrast", description: "", author: "", lang: "en", postBase: "/",
  style: "frame", dateFormat: { month: "long", day: "2-digit", year: "numeric" },
  navigation: [],
  external: [
    { title: "Toggle color scheme", action: "toggle" },
    { title: "Subscribe", url: "/feed.xml", icon: "rss" },
    { title: "Search posts", action: "search" },
  ],
  footer: [],
};

export default function contrast({ postBase = defaultConfig.postBase, ...options } = {}) {
  if (typeof postBase !== "string" || !/^\/(?:(?!\.{1,2}(?:\/|$))[\p{L}\p{N}._~-]+\/?)*$/u.test(postBase)) {
    throw new TypeError('postBase must be an absolute URL path such as "/" or "/blog/".');
  }
  globalThis.site = {
    ...structuredClone(defaultConfig), ...options, postBase: postBase.replace(/\/?$/, "/"),
  };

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
      if (site.postBase !== "/")
        add("/", "Home.astro");
      add(site.postBase.slice(0, -1) || "/", "Archive.astro");
      add(site.postBase + "[...slug]", "Post.astro");
      add("/404", "NotFound.astro");
      add("/rss.xml", "feed.js");
      add("/feed.xml", "feed.js");
      add("/search.json", "search.js");
      add("/sitemap.xml", "sitemap.js");

      const rehypePlugins = [rehypeKatex];
      if (config.base !== "/")
        rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, config.base)));
      const processor = unified({ remarkPlugins: [remarkMath], rehypePlugins });
      updateConfig({
        vite: { ssr: { noExternal: [name] } },
        markdown: { processor, shikiConfig: { theme: "github-dark" } },
      });
    },
  } };
}