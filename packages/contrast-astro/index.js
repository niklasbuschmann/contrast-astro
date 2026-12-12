import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { rewriteLinks, url } from "./src/lib/urls.js";
import { menuSymbols } from "./src/menu-icons.js";
import { registerRoutes } from "./src/routes.js";
import { siteConfig } from "./src/config.js";

function lineNumbers(node) {
  if (this.options.meta?.__raw?.split(/\s+/).includes("linenos")) node.properties["data-line-numbers"] = "";
}

export default function contrast(options) {
  const site = siteConfig(options);
  const hooks = { "astro:config:setup": setup, "astro:routes:resolved": routesResolved };
  return { name: "contrast-astro", hooks };

  function routesResolved({ routes }) {
    site.routes = routes.filter(route => route.pathname)
      .map(({ pattern: route, type, isPrerendered: prerender }) => ({ route, type, prerender }));
  }

  function setup(context) {
    const { config, updateConfig } = context;
    registerRoutes(context, site.postBase);
    site.symbols = menuSymbols(site);
    site.trailingSlash = config.trailingSlash === "always" || (config.trailingSlash === "ignore" && config.build.format === "directory");
    const rehypePlugins = [rehypeKatex];
    if (config.base !== "/") rehypePlugins.push(() => tree => rewriteLinks(tree, path => url(path, config.base)));
    const processor = unified({ remarkPlugins: [remarkMath], rehypePlugins });
    const shikiConfig = { theme: "github-dark", transformers: [{ pre: lineNumbers }] };
    updateConfig({
      markdown: { processor, shikiConfig },
      vite: {
        ssr: { noExternal: ["contrast-astro"] },
        plugins: [{
          name: "contrast-astro",
          config: () => ({ define: { __CONTRAST_SITE__: JSON.stringify(site) } }),
        }],
      },
    });
  }
}
