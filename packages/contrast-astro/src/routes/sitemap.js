import { posts } from "../lib/posts.js";
import { routeUrl } from "../lib/urls.js";
import { pages } from "virtual:contrast/routes";

const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export async function GET({ site }) {
  const entries = await posts();
  const urls = new Map(pages.map(path => [new URL(routeUrl(path), site).href, undefined]));
  const modified = post => post.updatedDate ?? post.date;
  if (entries.length) urls.set(new URL(routeUrl("/"), site).href, new Date(Math.max(...entries.map(modified))));
  for (const post of entries) urls.set(post.permalink, modified(post));
  const rows = Array.from(urls, ([href, date]) =>
    `<url><loc>${escape(href)}</loc>${date ? `<lastmod>${date.toISOString()}</lastmod>` : ""}</url>`);
  return new Response(`<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rows.join("\n")}</urlset>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
