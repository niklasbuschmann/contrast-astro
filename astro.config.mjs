import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

const base = (process.env.BASE_PATH || "/").replace(/\/$/, "");
export default defineConfig({
  site: process.env.SITE_URL || "http://localhost:4321",
  base: base || "/",
  redirects: { "/welcome-to-jekyll": base + "/welcome-to-astro/" },
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: {
      theme: "github-dark",
      transformers: [{
        pre(node) {
          if (this.options.meta?.__raw?.split(/\s+/).includes("linenos")) node.properties["data-line-numbers"] = "";
        },
      }],
    },
  },
});
