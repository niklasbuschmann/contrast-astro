# contrast-astro

A reusable Astro blog theme with Contrast layouts, search, Atom and RSS helpers, build-time KaTeX, and three styles. Use it with Astro 7.5 or later in the 7.x series.

Install the package and add `contrast(site)` to `integrations` in your Astro configuration. Import `contrast` from `contrast-astro`; `site` is a plain object with your title, author, description and optional settings. The theme reads the Astro content collection named `blog`, with entries published at `/blog/<id>/`. The starter includes the content schema, Markdown and MDX setup, routes and feeds.

Use the starter’s `src/layouts/BlogPost.astro` to wrap `contrast-astro/BlogPost.astro` with site-specific markup. The 2.1 post route uses the prepared `post.html` for its content slot and passes `head={post.head}` for styles and scripts used by MDX components. Existing 2.0 blogs should adopt the updated route once when upgrading. The theme also exports the homepage, archive, standalone page and 404 layouts. CSS, fonts, search code and navigation icons ship with the package. Run `npm update contrast-astro` in a consuming blog to take a compatible published update.

Contrast uses the Unlicense. Font Awesome, PT Sans and KaTeX license notices are included in `assets/`.
