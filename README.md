# Contrast for Astro

A Markdown and MDX blog with full-text search, Atom and RSS feeds, and build-time KaTeX and syntax highlighting. The npm package provides the theme layouts and styles. This repository includes a complete starter blog.

## Installation

In an Astro project, install [`contrast-astro`](https://www.npmjs.com/package/contrast-astro) from npm.

```sh
npm install contrast-astro
```

Contrast 2.1 requires Astro 7.5 or later in the 7.x series. In a new project, npm also installs the compatible Astro and MDX peer dependencies. Run `npm update contrast-astro` to pick up compatible theme releases.

## Minimal example

To start from an empty directory with Node.js 24 LTS and npm, create a project with one Markdown page.

```sh
mkdir my-blog
cd my-blog
npm init -y
npm install contrast-astro
mkdir -p src/pages
```

Create `astro.config.mjs` in `my-blog/`. Set `site` to your public URL. Empty menus keep the header focused on the single page.

```js
import { defineConfig } from "astro/config";
import contrast from "contrast-astro";

export default defineConfig({
  site: "https://example.com",
  integrations: [contrast({ title: "My blog", navigation: [], external: [] })],
});
```

Create `src/pages/index.md`. The `layout` field applies the theme to the homepage.

```markdown
---
layout: contrast-astro/Page.astro
title: Hello, world
---

My first page with Contrast.
```

Run `npx astro dev` from `my-blog/` and open the URL Astro prints. To change the stylesheet, pass `style: "index"` or `style: "minimal"` alongside `title`. The default is `"frame"`.

## Write a post

For a blog with a post index and individual post pages, use the starter’s [blog collection](src/content.config.ts), [homepage](src/pages/index.astro) and [post route](src/pages/blog/%5B...slug%5D.astro) with its [post layout](src/layouts/BlogPost.astro). The homepage route replaces the single Markdown homepage above. The starter also shows how to enable [MDX and the sitemap](astro.config.mjs) and add [feeds and search](src/pages/).

Create `src/content/blog/random-walk.md` to publish a post at `/blog/random-walk/`.

```markdown
---
title: A symmetric random walk
pubDate: 2026-12-10
---

Take a step left or right with equal probability.

<!--more-->

After $n$ independent steps from the origin, the mean squared displacement is

$$
\langle S_n^2\rangle = n.
$$
```

The homepage uses the first block as the excerpt, or everything before `<!--more-->` if you include it. Use `.mdx` for posts with Astro components. Add `draft: true` to the front matter to keep a post unpublished.

## Build and deploy

Build the site and preview the generated `dist/` directory locally.

```sh
npx astro build
npx astro preview
```

With only the example homepage, Astro reports an empty or missing `blog` collection and still builds `dist/index.html`. Deploy `dist/` to your static host.

The repository starter reads `SITE_URL` and `BASE_PATH` from the environment. For a project site such as `https://username.github.io/contrast-astro/`, build the starter with `SITE_URL=https://username.github.io BASE_PATH=/contrast-astro npm run build`.

Contrast uses the [Unlicense](UNLICENSE.txt). Font and icon license notices ship with the theme.
