import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import contrast from "contrast-astro";
import site from "./src/consts.ts";

const base = (process.env.BASE_PATH || "/").replace(/\/$/, "");
const posts = site.postBase.replace(/\/$/, "");

export default defineConfig({
  site: process.env.SITE_URL || "http://localhost:4321",
  base: base || "/",
  integrations: [contrast(site), mdx(), sitemap()],
  redirects: {
    "/archive": base + posts + "/",
    "/welcome-to-jekyll": base + posts + "/welcome-to-astro/",
  },
});
