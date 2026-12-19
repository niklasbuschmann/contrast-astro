import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { transformerRenderLineNumber } from "@shikijs/transformers";
import { rewriteLinks, url } from "./src/links.js";
import { siteConfig } from "./src/config.js";

const name = "contrast-astro";

const register = ({ injectRoute }, base) => {
  const add = (pattern, file) => injectRoute({ pattern, entrypoint: new URL("./src/" + file, import.meta.url) });
  if (base !== "/") add("/", "Home.astro");
  add(base.slice(0, -1) || "/", "Archive.astro");
  add(base + "[...slug]", "Post.astro");
  add("/404", "NotFound.astro");
  add("/rss.xml", "feed.js");
  add("/feed.xml", "feed.js");
  add("/search.json", "search.js");
  add("/sitemap.xml", "sitemap.js");
};

export default function contrast(options) {
  const site = siteConfig(options);
  const config = () => ({ define: { __CONTRAST_SITE__: JSON.stringify(site) } });
  const vite = { ssr: { noExternal: [name] }, plugins: [{ name, config }] };
  return { name, hooks: {
    "astro:routes:resolved"({ routes }) {
      site.routes = routes.filter(r => r.pathname).map(r => ({ route: r.pattern, type: r.type, prerender: r.isPrerendered }));
    },
    "astro:config:setup"(ctx) {
      register(ctx, site.postBase);
      const markdown = { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex], shikiConfig: { theme: "github-dark", transformers: [transformerRenderLineNumber()] } };
      if (ctx.config.base !== "/")
        markdown.rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, ctx.config.base)));
      ctx.updateConfig({ vite, markdown });
    }
  } };
}
