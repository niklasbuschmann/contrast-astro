import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { rewriteLinks, url } from "./src/lib/urls.js";
import { menuSymbols } from "./src/menu-icons.js";
import { registerRoutes } from "./src/routes.js";
import { siteConfig } from "./src/config.js";

export default function contrast(options = {}) {
  const site = siteConfig(options);
  return {
    name: "contrast-astro",
    hooks: {
      "astro:config:setup"(context) {
        const { config, updateConfig } = context;
        registerRoutes(context, site.postBase);
        const rehypePlugins = [rehypeKatex];
        if (config.base !== "/") rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, config.base)));
        updateConfig({
          markdown: {
            processor: unified({ remarkPlugins: [remarkMath], rehypePlugins }),
            shikiConfig: {
              theme: "github-dark",
              transformers: [{
                pre(node) {
                  if (this.options.meta?.__raw?.split(/\s+/).includes("linenos")) node.properties["data-line-numbers"] = "";
                },
              }],
            },
          },
          vite: {
            ssr: { noExternal: ["contrast-astro"] },
            define: { __CONTRAST_SITE__: JSON.stringify({ ...site, symbols: menuSymbols(site) }) },
          },
        });
      },
    },
  };
}
