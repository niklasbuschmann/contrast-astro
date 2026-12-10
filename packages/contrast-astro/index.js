import { normalizePostBase, registerRoutes } from "./src/routes.js";
import defaults from "./src/defaults.js";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { visit } from "unist-util-visit";

// Native article pages and the generated excerpts both support project sites.
function projectLinks(base) {
  const prefix = base.replace(/\/$/, "");
  return () => tree => {
    if (!prefix) return;
    visit(tree, "element", ({ properties }) => {
      for (const key of ["href", "src", "poster"]) {
        const path = properties[key];
        if (typeof path === "string" && path.startsWith("/") && !path.startsWith("//") && path !== prefix && !path.startsWith(prefix + "/")) {
          properties[key] = prefix + path;
        }
      }
    });
  };
}

export default function contrast(options = {}) {
  const site = { ...defaults, ...options, comments: { ...defaults.comments, ...options.comments } };
  site.postBase = normalizePostBase(site.postBase);
  if (!options.navigation) {
    site.navigation = defaults.navigation.map(item => item.url === defaults.postBase ? { ...item, url: site.postBase } : item);
  }
  let pages = ["/"];
  let reserved = [];
  return {
    name: "contrast-astro",
    hooks: {
      "astro:routes:resolved"({ routes }) {
        const fixed = routes.filter(route => route.params.length === 0);
        reserved = fixed.map(route => route.pattern.replace(/\/$/, ""));
        pages = fixed.filter(route => route.type === "page" && route.isPrerendered && !["/404", "/500"].includes(route.pattern))
          .map(route => route.pattern.replace(/\/$/, "") + "/");
      },
      "astro:config:setup"(context) {
        const { config, updateConfig } = context;
        registerRoutes(context, site.postBase);
        updateConfig({
          markdown: {
            processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex, projectLinks(config.base)] }),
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
            plugins: [{
              name: "contrast-site-config",
              resolveId(id) { if (id === "virtual:contrast/site" || id === "virtual:contrast/routes") return "\0" + id; },
              load(id) {
                if (id === "\0virtual:contrast/site") return "export default " + JSON.stringify(site);
                if (id === "\0virtual:contrast/routes") return `export const pages = ${JSON.stringify(pages)}, reserved = ${JSON.stringify(reserved)};`;
              },
            }],
          },
        });
      },
    },
  };
}
