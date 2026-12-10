import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import contrast from "contrast-astro";

export default defineConfig({
  site: process.env.SITE_URL || "http://localhost:4321",
  base: process.env.BASE_PATH || "/",
  integrations: [contrast({ author: "Niklas Buschmann" }), mdx()],
});
