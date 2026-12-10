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

Contrast registers the homepage, archive, article pages, 404 page, icon sprite, search index, Atom and RSS feeds, and blog sitemap. A matching file in `src/pages/` takes precedence. For example, create `src/pages/index.astro` to customize the homepage or `src/pages/feed.xml.js` to keep an existing Atom feed format. Existing 2.1 projects can remove stock route wrappers when upgrading. Keep any routes that contain your own changes.

Set `style` to `"frame"` (default), `"index"`, or `"minimal"`. Set `navigation` and `external` for header links. For articles with embedded Astro components, add the MDX integration as shown in the [starter configuration](astro.config.mjs).

## Build and update

```sh
npx astro build
npx astro preview
```

Deploy `dist/` to a static host.

### Upgrade from 2.x

To keep your existing `/blog/<slug>/` links, set `postBase: "/blog/"` in the options passed to `contrast()`. To adopt root-level links, use the default and remove any stock 2.1 post and archive wrappers under `src/pages/blog/`. Add redirects for old public URLs if you move an existing blog. Your own homepage or feed in `src/pages/` still takes precedence.

After version 3 is published, run the following in the blog repository and commit `package.json` and `package-lock.json`.

```sh
npm install 'contrast-astro@^3'
npm run build
```

For later compatible releases, use `npm update contrast-astro`.

The repository root is a working starter. Run `npm ci` and `npm run dev` to try it. To release the theme, run `npm run build`, inspect `npm publish --workspace contrast-astro --access public --dry-run`, then repeat the publish command without `--dry-run`.

Contrast uses the [Unlicense](UNLICENSE.txt). Font and icon license notices ship with the theme.
