# Contrast for Astro

A Markdown blog starter with three layouts, full-text search, an Atom feed, and build-time KaTeX and syntax highlighting. Adapted from the [original Contrast theme](https://github.com/niklasbuschmann/contrast).

## Start a blog

From the project directory, use Node.js 24 LTS and run

```sh
npm ci
npm run dev
```

Open the local address printed by Astro. Run `npm test` to build the production site and check its menu icons, search links and feed. Run `npm run preview` to serve that build locally.

## Make it yours

Edit `src/site.js` for the title, author, language, date format, navigation, and footer. Choose `frame` (default), `index`, or `minimal` for the stylesheet. A menu item takes a title, a URL, and an optional Font Awesome icon ID. A configured footer replaces the previous/next post navigation. Set `comments.disqusShortname` or `comments.issoUrl` to enable comments.

Add Markdown files under `src/posts/`. For example, `src/posts/first-post.md` appears at `/first-post/`.

```markdown
---
title: My first post
date: 2026-12-10
tags: [math]
---

This paragraph appears on the homepage.

<!--more-->

The rest of the article starts here. An inline equation is $E=mc^2$.
```

The homepage uses everything before `<!--more-->`, or the first block when the marker is absent. Optional front matter includes `description`, `hero`, `author`, `categories`, and `draft: true`. Put site assets in `public/assets/`, or reference images alongside the Markdown file. See `src/pages/about.md` for a standalone page.

For display math, put `$$` on separate lines around the formula. Standalone pages using the Page layout can enable KaTeX styles with `math: true`. Posts and homepage excerpts detect formulas automatically. For highlighted code, use a fenced block with a language name. Add `linenos` after the language for line numbers.

## Deploy the site

**GitHub Pages.** Push the source to your repository and select **GitHub Actions** in **Settings → Pages**. Run the workflow manually or push to `main` or `master`. It builds with the repository’s Pages address, including any project subpath, and deploys the checked output. Pull requests run the build checks at a test subpath.

**Other static hosts.** Set `SITE_URL` to your public origin. Set `BASE_PATH` when serving the blog below the domain root. Build and upload the contents of `dist/`.

```sh
SITE_URL=https://example.com BASE_PATH=/blog npm run build
```

## Distribute the starter

A public GitHub repository can be used directly with Astro’s starter command. Substitute the repository you published.

```sh
npm create astro@latest -- --template OWNER/REPOSITORY
```

For an npm release, check the package name, repository URL and version in `package.json`, then run

```sh
npm ci
npm test
npm publish --dry-run
```

Run `npm publish --access public` from your authenticated npm account to release. The package contains the starter source and its lockfile. To use a downloaded package tarball, extract it, enter the `package/` directory, and run `npm ci` and `npm run dev`.

## Credits

Contrast uses the Unlicense. The PT Sans, Font Awesome, and KaTeX notices are included under `public/assets/`. The demo posts reference the original external photos, YouTube video and GitHub Gist.
