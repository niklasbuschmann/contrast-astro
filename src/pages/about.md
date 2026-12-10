---
layout: contrast-astro/Page.astro
title: About
description: A simple and elegant Astro theme.
hero: /assets/about.svg
---

Contrast is a lightweight blog theme with a searchable archive, light and dark color schemes, and three layout styles. Its templates render to static HTML.

## Writing

Add a Markdown file to `src/content/blog/` and give it a title and `pubDate`. A file named `hello.md` appears at `/blog/hello/`. Use `<!--more-->` to mark the end of the homepage excerpt.

## Configuration

Set the site title, author, navigation and layout in `src/consts.ts`. Choose `frame`, `index`, or `minimal` for the stylesheet.

## Math and code

Write inline equations between dollar signs and display equations between pairs of dollar signs on separate lines. Astro renders math and highlighted code during the build.

## License

Contrast is [public domain](https://unlicense.org/). The bundled fonts and icons include their own licenses.
