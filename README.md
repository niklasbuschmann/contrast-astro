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

Run `npx astro dev`. The homepage shows excerpts, `/blog/` lists the posts, and the first post appears at `/blog/hello/`. Use `<!--more-->` to end an excerpt and `draft: true` to hide a post. The collection accepts both `pubDate` and `date`. Smaller `weight` values sort first among posts published on the same date.

## Routes and settings

Set `postBase` in the Contrast options to choose where articles appear. The default is `"/blog/"`. With `postBase: "/"`, the homepage is the archive and `hello.md` appears at `/hello/`. With `postBase: "/notes/"`, the archive is at `/notes/` and the article at `/notes/hello/`. Astro’s own `base` sets the deployment path for the entire site.

Contrast registers the homepage, archive, article pages, 404 page, icon sprite, search index, Atom and RSS feeds, and blog sitemap. A matching file in `src/pages/` takes precedence. For example, create `src/pages/index.astro` to customize the homepage or `src/pages/feed.xml.js` to keep an existing Atom feed format. Existing 2.1 projects can remove stock route wrappers when upgrading. Keep any routes that contain your own changes.

Set `style` to `"frame"` (default), `"index"`, or `"minimal"`. Set `navigation` and `external` for header links. For articles with embedded Astro components, add the MDX integration as shown in the [starter configuration](astro.config.mjs).

## Build and update

```sh
npx astro build
npx astro preview
```

Deploy `dist/` to a static host. To update the theme, run `npm update contrast-astro` and commit the updated lockfile.

The repository root is a working starter. Run `npm ci` and `npm run dev` to try it. To release the theme, run `npm run build`, inspect `npm publish --workspace contrast-astro --access public --dry-run`, then repeat the publish command without `--dry-run`.

Contrast uses the [Unlicense](UNLICENSE.txt). Font and icon license notices ship with the theme.
