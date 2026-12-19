import fs from "node:fs";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { visit } from "unist-util-visit";
import { url } from "./src/site.js";

const name = "contrast-astro";
const exts = [".astro", ".js", ".ts", ".md", ".mdx"];

export function siteConfig({ postBase = "/", ...options } = {}) {
  if (typeof postBase !== "string" || !/^\/(?:(?!\.{1,2}(?:\/|$))[\p{L}\p{N}._~-]+\/?)*$/u.test(postBase)) {
    throw new TypeError('postBase must be an absolute URL path such as "/" or "/blog/".');
  }
  postBase = postBase.replace(/\/?$/, "/");
  return {
    title: "Contrast", description: "A minimal blog theme for Astro.", author: "", lang: "en", postBase,
    style: "frame", dateFormat: { month: "long", day: "2-digit", year: "numeric" },
    navigation: [{ title: "Archive", url: postBase }, { title: "About", url: "/about/" }],
    external: [
      { title: "Toggle color scheme", action: "toggle" },
      { title: "GitHub", url: "https://github.com", icon: "github-fill" },
      { title: "Subscribe", url: "/rss.xml", icon: "rss" },
      { title: "Search posts", action: "search" },
    ],
    footer: [], ...options,
  };
}

export function rewriteLinks(tree, resolve) {
  visit(tree, "element", ({ properties }) => {
    for (const key of ["href", "src", "poster"]) {
      if (typeof properties[key] === "string") properties[key] = resolve(properties[key]);
    }
  });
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
        if (!exists) injectRoute({ pattern, entrypoint: new URL("./src/" + file, import.meta.url) });
      };
      const rehypePlugins = [rehypeKatex];
      if (site.postBase !== "/") {
        add("/", "Home.astro");
        rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, site.postBase)));
      }
      add(site.postBase.slice(0, -1) || "/", "Archive.astro");
      add(site.postBase + "[...slug]", "Post.astro");
      for (const [pattern, file] of [
        ["/404", "NotFound.astro"],
        ["/rss.xml", "feed.js"],
        ["/feed.xml", "feed.js"],
        ["/search.json", "search.js"],
        ["/sitemap.xml", "sitemap.js"],
      ]) add(pattern, file);

      updateConfig({
        vite: { ssr: { noExternal: [name] }, plugins: [{ name, config: () => ({ define: { __CONTRAST_SITE__: JSON.stringify(site) } }) }] },
        markdown: { processor: unified({ remarkPlugins: [remarkMath], rehypePlugins }), shikiConfig: { theme: "github-dark" } },
      });
    },
  } };
}
