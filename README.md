# Contrast for Astro

A Markdown and MDX blog theme with search, light and dark modes, full-text RSS and Atom feeds, and build-time KaTeX and syntax highlighting.

[Live demo](https://niklasbuschmann.github.io/contrast-astro-demo/) · [Starter](https://github.com/niklasbuschmann/contrast-astro-demo) · [npm](https://www.npmjs.com/package/contrast-astro)

## Start a blog

With Node.js 24 and npm, create a copy of the demo and install its dependencies.

```sh
npm create astro@latest my-blog -- --template niklasbuschmann/contrast-astro-demo --install
cd my-blog
npm run dev
```

Edit [the welcome post](https://github.com/niklasbuschmann/contrast-astro-demo/blob/main/src/content/blog/welcome.md) and [the site configuration](https://github.com/niklasbuschmann/contrast-astro-demo/blob/main/astro.config.mjs). The [starter README](https://github.com/niklasbuschmann/contrast-astro-demo#deploy) covers deployment.

## Add to an existing Astro site

For Astro 7.5 and later 7.x releases, run `npm install contrast-astro`.

1. In [astro.config.mjs](https://github.com/niklasbuschmann/contrast-astro-demo/blob/main/astro.config.mjs), set `site` to your public URL, import `contrast` from `"contrast-astro"` and add `contrast({ title: "My blog" })` to `integrations`.
2. In [src/content.config.ts](https://github.com/niklasbuschmann/contrast-astro-demo/blob/main/src/content.config.ts), import `blogCollection` from `"contrast-astro/collection"` and register `blog: blogCollection()` in `collections`.
3. Add Markdown posts to `src/content/blog/` with a `title` and `pubDate` or `date`. For MDX, run `npx astro add mdx`.
4. Create an [About page](https://github.com/niklasbuschmann/contrast-astro-demo/blob/main/src/pages/about.astro) or remove its link from `navigation`. Markdown pages can use `layout: contrast-astro/Page.astro`.

## Settings

- By default the archive is the homepage and posts appear at `/<slug>/`. The starter sets `postBase: "/blog/"` for a separate archive and a homepage with excerpts. Use `<!--more-->` to end an excerpt.
- Use Astro’s `base` for a deployment subdirectory. Keep it out of menu URLs.
- Set `style` to `"frame"` (default), `"index"` or `"minimal"`. Use `navigation` for text links and `external` for icons and actions. See the [defaults](https://github.com/niklasbuschmann/contrast-astro/blob/main/src/config.js).
- Use [Akar icon names](https://icon-sets.iconify.design/akar-icons/) such as `icon: "github-fill"` or `icon: "rss"`. Unknown names display the link title.
- Set `draft: true` to hide a post. On the same date, lower `weight` values sort first.
- A matching file in `src/pages/` overrides a theme route, including the homepage, archive, posts, 404 page, `/search.json`, `/rss.xml`, `/feed.xml` and `/sitemap.xml`.

For custom layouts, import `postIndex()` for metadata or `posts()` for rendered content from `contrast-astro/posts`. To render an article, pass `post.entry` to `render()` from `astro:content` and use the returned `<Content />` component.

## Development

To preview local theme changes, clone both repositories side by side and start in `contrast-astro/`.

```sh
npm install
cd ../contrast-astro-demo
npm install --no-save ../contrast-astro
npm run dev
```

Run `npm install` in the demo to switch back to the published version.

[Unlicense](https://github.com/niklasbuschmann/contrast-astro/blob/main/UNLICENSE.txt). PT Sans, Akar Icons and KaTeX license notices ship with the theme.
