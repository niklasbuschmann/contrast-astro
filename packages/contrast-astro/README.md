# Contrast for Astro

A Markdown and MDX blog theme for Astro 7.5 and later in the 7.x series. Install with `npm install contrast-astro`. Add `contrast({ title: "My blog" })` to your Astro integrations and register the `blog` collection with `blogCollection()` from `contrast-astro/collection`. To enable MDX, run `npx astro add mdx`.

The theme supplies the homepage, archive, post route, full-text RSS (`/rss.xml`) and Atom (`/feed.xml`), sitemap, search and 404 page. Menu icons render as inline SVG at build time. Posts in `src/content/blog/` appear at `/<slug>/` by default. Set `postBase` to a prefix such as `"/articles/"` to group posts there. Manage any old URLs with Astro’s `redirects` setting. A file at the matching path in `src/pages/` overrides a theme route.

See the [installation example and settings](https://github.com/niklasbuschmann/contrast-astro#start-a-blog). Contrast uses the Unlicense. Font Awesome, PT Sans and KaTeX license notices are included in `assets/`.
