# Contrast for Astro

A Markdown and MDX blog with full-text search, Atom and RSS feeds, and build-time KaTeX and syntax highlighting. The repository root is a working blog. The reusable theme lives in [packages/contrast-astro](packages/contrast-astro/).

## Run locally

With Node.js 24 LTS installed, run the following from the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro. Edit `src/consts.ts` to set the title, author, description and style. Choose `frame` (default), `index` or `minimal`.

## Write a post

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

## Use Contrast in your own blog

Once the theme is on npm, copy `src/`, `public/`, `astro.config.mjs`, `tsconfig.json` and the root `package.json` into a new directory. From that directory, run

```sh
npm pkg delete workspaces
npm install
npm run dev
```

The starter already declares `contrast-astro` as a dependency. Commit the generated `package-lock.json`. To take a compatible theme update, run `npm update contrast-astro` and commit the updated lockfile. Your posts, settings and routes live in your blog repository.

## Build and deploy

Set `SITE_URL` to your public origin so canonical URLs, feeds and the sitemap point to your site.

```sh
SITE_URL=https://example.com npm run build
npm run preview
```

Deploy the generated `dist/` directory to a static host. For a project site such as `https://username.github.io/contrast-astro/`, build with `SITE_URL=https://username.github.io` and `BASE_PATH=/contrast-astro`.

## Publish the theme

From the repository root, sign in with an npm account that has two-factor authentication enabled. The workspace flag selects the reusable theme.

```sh
npm login
npm ci
npm run build
npm publish --workspace contrast-astro --access public --dry-run
```

Check the package name, version and files in the preview, then publish and confirm the registry version.

```sh
npm publish --workspace contrast-astro --access public
npm view contrast-astro version
```

For later releases, give the package a new version first. For a bug fix, use `npm version patch --workspace contrast-astro` and commit the updated manifest and lockfile.

Contrast uses the [Unlicense](UNLICENSE.txt). Font and icon license notices ship with the theme.
