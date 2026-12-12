# Contrast for Astro

A Markdown and MDX blog theme with search, full-text RSS (`/rss.xml`) and Atom (`/feed.xml`) feeds, and build-time KaTeX and syntax highlighting.

## Start a blog

### 1. Create the project

Install [Node.js 24 LTS](https://nodejs.org/) with npm, then run these commands in a terminal.

```sh
mkdir my-blog
cd my-blog
npm init -y
npm pkg set type=module scripts.dev="astro dev" scripts.build="astro build" scripts.preview="astro preview"
npm install contrast-astro
mkdir -p src/content/blog src/pages
```

### 2. Configure the blog and its menu

Create `astro.config.mjs` in `my-blog/`. Replace `https://example.com` with the public URL of your site before publishing.

```js
import { defineConfig } from "astro/config";
import contrast from "contrast-astro";

export default defineConfig({
  site: "https://example.com",
  integrations: [contrast({
    title: "My blog",
    postBase: "/blog/",
    navigation: [
      { title: "Archive", url: "/blog/" },
      { title: "About", url: "/about/" },
    ],
    external: [
      { title: "Subscribe", url: "/rss.xml", icon: "rss" },
      { title: "Search posts", action: "search" },
      { title: "Toggle color scheme", action: "toggle" },
    ],
  })],
});
```

The site title links to the homepage. `navigation` lists the text links in display order. `external` adds feed, search and color-scheme controls to the header. Contrast creates the archive at `postBase`. You create the About page in step 5.

Set `icon` to a Font Awesome Free brand or solid icon name such as `"github"` or `"rss"`. Contrast embeds menu icons as inline SVG at build time. If an icon is missing, the link displays its title.

### 3. Register the posts

Create `src/content.config.ts` to register the blog collection.

```ts
import { blogCollection } from "contrast-astro/collection";

export const collections = { blog: blogCollection() };
```

### 4. Write your first post

Create `src/content/blog/hello.md`. The filename gives the post its URL, `/blog/hello/`. The text before `<!--more-->` appears on the homepage.

```markdown
---
title: Hello, world
pubDate: 2026-12-10
---

Welcome to my blog.

<!--more-->

This is my first post.
```

### 5. Create the About page

Create `src/pages/about.md`. The layout gives this page the same header and menu as the posts.

```markdown
---
layout: contrast-astro/Page.astro
title: About
---

I write about mathematics and software.
```

To add another menu page, create a file such as `src/pages/contact.md` with the same layout and add `{ title: "Contact", url: "/contact/" }` to `navigation`.

### 6. Run the blog

```sh
npm run dev
```

Open the local URL printed by Astro (usually `http://localhost:4321`). Click **Archive**, open **Hello, world**, then click **About**. Click the site title to return to the homepage.

### 7. Build and publish

Stop the development server with Ctrl+C, then build and preview the production site.

```sh
npm run build
npm run preview
```

Deploy the contents of `dist/` to a static host. If your host builds from Git, use `npm run build` as its build command and `dist` as its output directory.

For GitHub Pages at `https://username.github.io/my-blog/`, set `site: "https://username.github.io"` and `base: "/my-blog"` in `astro.config.mjs`. Keep the menu URLs as written. Contrast adds the deployment prefix to them. Follow [Astro’s GitHub Pages guide](https://docs.astro.build/en/guides/deploy/github/) to configure the deployment workflow.

## Routes and settings

The default `postBase` is `"/"`, with the archive on the homepage and posts at `/<slug>/`. If you change `postBase` in the example, update the Archive menu URL to match. Astro’s own `base` sets the deployment path for the entire site.

Use `draft: true` to hide a post. The collection accepts both `pubDate` and `date`. Smaller `weight` values sort first among posts published on the same date.

Contrast registers the homepage, archive, article pages, 404 page, search index, Atom and RSS feeds, and blog sitemap. A matching file in `src/pages/` takes precedence. For example, create `src/pages/index.astro` to customize the homepage or `src/pages/feed.xml.js` to keep an existing Atom feed format.

Set `style` to `"frame"` (default), `"index"`, or `"minimal"`. For MDX, run `npx astro add mdx`. The [starter configuration](astro.config.mjs) already includes it.

Version 4 generates posts only at the configured `postBase`. If you change published URLs, add the specific redirects you need to Astro’s `redirects` setting. The starter now publishes one sitemap at `/sitemap.xml`. If you submitted `/sitemap-index.xml` to a search engine, update the submitted URL.

## Custom layouts

Use `postIndex()` from `contrast-astro/posts` for lists that only need post metadata. Use `posts()` for full HTML, excerpts, feed content and search text.

For a custom article page, call `const { Content } = await render(post.entry)` with `render` from `astro:content`, then place `<Content />` in your layout. Astro includes styles and scripts from MDX components automatically. The theme no longer provides a separate `post.head` string.

## Update the theme

Run `npm update contrast-astro` to install theme updates within the version range in your `package.json`, then rebuild. To use the same KaTeX and CSS selector versions as the starter, copy its `overrides` into your root manifest and run `npm install`. See the [starter package.json](package.json).

Contrast uses the [Unlicense](UNLICENSE.txt). Font and icon license notices ship with the theme.
