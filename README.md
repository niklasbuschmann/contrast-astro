# Contrast for Astro

A Markdown and MDX blog with the Contrast design and the [official Astro blog](https://github.com/withastro/astro/tree/main/examples/blog) project structure. The root is a working blog. The reusable npm theme lives in `packages/contrast-astro/`.

## Run the blog

With Node.js 24 LTS, run `npm ci` and `npm run dev` from the root. Use `npm run build` for a production build and `npm run preview` to serve it locally.

## Write a post

Create `src/content/blog/first-post.md`. It will appear at `/blog/first-post/`.

```markdown
---
title: A symmetric random walk
description: The variance after independent steps.
pubDate: 2026-12-10
tags: [probability]
---

Take a step left or right with equal probability.

<!--more-->

After $n$ independent steps from the origin,

$$
\langle S_n^2\rangle = n.
$$
```

The `blog` collection is defined in `src/content.config.ts`. Supported front matter includes `updatedDate`, a local `heroImage`, `tags`, `categories`, `author`, and `draft: true`. Put `<!--more-->` in Markdown to end the homepage excerpt, or use the default first block. MDX also supports Astro components. The blog builds KaTeX and syntax highlighting into its HTML. Add `linenos` to a fenced code block for line numbers.

Edit `src/consts.ts` for the title, author, description and stylesheet (`frame`, `index`, or `minimal`). Navigation, footer, language, date format, Disqus and Isso settings can also be supplied there. See the theme’s `src/defaults.js` for the options. Use `src/layouts/BlogPost.astro` for site-specific post markup. Keep your own files in `public/` or alongside your posts.

## Pages and feeds

The homepage shows excerpts, `/blog/` lists the posts, and `src/pages/blog/[...slug].astro` renders individual entries through the post layout. The starter publishes `/rss.xml`, the existing Atom feed at `/feed.xml`, the search index at `/search.json`, and the sitemap at `/sitemap-index.xml`.

For an existing Contrast site, move the contents of `src/posts/` to `src/content/blog/` and move your site settings from `src/site.js` to `src/consts.ts`. Existing `date` fields are accepted as `pubDate`. The built site supplies redirects for previous root-level post URLs and the archive. Static site pages take precedence when a name is reserved.

## Use a separately versioned theme

For a personal site, use the standalone blog download or keep the root app and remove the `packages/` workspace. The app depends on `contrast-astro`; routes and posts stay in the blog. Before the theme is on npm, install the supplied package tarball. Once the package is published, switch to the registry and commit the updated lockfile.

```sh
npm install contrast-astro@^2
npm run build
```

Future compatible releases can be installed with `npm update contrast-astro`. The full source repository uses an npm workspace so a fresh clone also builds before the first publication. To release the theme from the source repository, run `npm run build`, then `npm publish --dry-run --workspace contrast-astro`. When ready, publish with `npm publish --access public --workspace contrast-astro`.

## Upgrade a 2.0 blog

Update the theme and replace `src/pages/blog/[...slug].astro` with the route in this starter (or apply the small route patch). The route passes `post.head` to the layout and places `post.html` in its content slot. A custom post layout can continue to wrap that slot. Each production build renders each published post body once and reuses it for the article, excerpts, search and feeds. Development requests read fresh content.

## Deploy

For GitHub Pages, select **GitHub Actions** in **Settings → Pages**, then push to `main` or `master`, or trigger the workflow manually. On another host, set `SITE_URL` to the origin and optionally `BASE_PATH` to a project path. Publish the contents of `dist/`.

Contrast uses the Unlicense. Font, icon and KaTeX notices are included in the theme package.
