# Contrast for Astro

A Markdown and MDX blog theme with full-text search, Atom and RSS feeds, and build-time KaTeX and syntax highlighting.

## Start a blog

From an empty directory, use Node.js 24 LTS and npm.

```sh
npm init -y
npm install contrast-astro
mkdir -p src/content/blog
```

Set your public URL and blog title in `astro.config.mjs`.

```js
import { defineConfig } from "astro/config";
import contrast from "contrast-astro";

export default defineConfig({
  site: "https://example.com",
  integrations: [contrast({ title: "My blog", navigation: [] })],
});
```

Create `src/content.config.ts` to register the blog collection.

```ts
import { blogCollection } from "contrast-astro/collection";

export const collections = { blog: blogCollection() };
```

Create `src/content/blog/hello.md`.

```markdown
---
title: Hello, world
pubDate: 2026-12-10
---

Welcome to my blog.
```

Run `npx astro dev`. The homepage lists your posts, and the first post appears at `/hello/`. Use `draft: true` to hide a post. The collection accepts both `pubDate` and `date`. Smaller `weight` values sort first among posts published on the same date.

## Routes and settings

Set `postBase` in the Contrast options to choose where articles appear. The default is `"/"`, with the archive on the homepage. Set `postBase: "/blog/"` to show excerpts on the homepage, an archive at `/blog/`, and posts at `/blog/<slug>/`. Other prefixes work the same way. Use `<!--more-->` to mark the end of an excerpt. Astro’s own `base` sets the deployment path for the entire site.

Contrast registers the homepage, archive, article pages, 404 page, icon sprite, search index, Atom and RSS feeds, and blog sitemap. A matching file in `src/pages/` takes precedence. For example, create `src/pages/index.astro` to customize the homepage or `src/pages/feed.xml.js` to keep an existing Atom feed format.

Set `style` to `"frame"` (default), `"index"`, or `"minimal"`. Set `navigation` and `external` for header links. For MDX, run `npx astro add mdx`. The [starter configuration](astro.config.mjs) already includes it.

Version 4 generates posts only at the configured `postBase`. If you change published URLs, add the specific redirects you need to Astro’s `redirects` setting. The starter now publishes one sitemap at `/sitemap.xml`. If you submitted `/sitemap-index.xml` to a search engine, update the submitted URL.

## Build and update

```sh
npx astro build
npx astro preview
```

Deploy `dist/` to a static host. For a separate npm site, copy the `overrides` from the [starter package.json](package.json) to the site’s root manifest to use the same patched KaTeX and CSS selector dependencies.

Contrast uses the [Unlicense](UNLICENSE.txt). Font and icon license notices ship with the theme.
