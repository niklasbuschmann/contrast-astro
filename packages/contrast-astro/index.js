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
  return {
    name: "contrast-astro",
    hooks: {
      "astro:config:setup"({ config, updateConfig, injectRoute, command }) {
        // Dev matches the old URL directly. Static hosts serve its index.html.
        injectRoute({
          pattern: command === "dev" ? "/[...slug]" : "/[...slug]/index.html",
          entrypoint: new URL("./src/lib/legacy.js", import.meta.url),
        });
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
              resolveId(id) { if (id === "virtual:contrast/site") return "\0" + id; },
              load(id) { if (id === "\0virtual:contrast/site") return "export default " + JSON.stringify(site); },
            }],
          },
        });
      },
    },
  };
}
