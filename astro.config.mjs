import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import contrast from "contrast-astro";
import site from "./src/consts.ts";

const base = (process.env.BASE_PATH || "/").replace(/\/$/, "");
export default defineConfig({
  site: process.env.SITE_URL || "http://localhost:4321",
  base: base || "/",
  integrations: [contrast(site), mdx(), sitemap()],
  redirects: {
    "/archive": base + "/blog/",
    "/welcome-to-jekyll": base + "/blog/welcome-to-astro/",
  },
});
