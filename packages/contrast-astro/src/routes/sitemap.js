import xml from "xml-js";
import { lastModified, postIndex, staticRoutes } from "../lib/posts.js";
import { routeUrl } from "../lib/urls.js";

export async function GET({ site }) {
  const entries = await postIndex();
  const urls = new Map(staticRoutes()
    .filter(route => route.type === "page" && route.prerender && !["/404", "/500"].includes(route.route))
    .map(route => [new URL(routeUrl(route.route.replace(/\/$/, "") + "/"), site).href, undefined]));
  for (const post of entries) urls.set(post.permalink, post.updatedDate ?? post.date);
  if (entries.length) urls.set(new URL(routeUrl("/"), site).href, lastModified(entries));
  const url = Array.from(urls, ([loc, date]) => date ? { loc, lastmod: date.toISOString() } : { loc });
  const urlset = { _attributes: { xmlns: "http://www.sitemaps.org/schemas/sitemap/0.9" }, url };
  return new Response(xml.js2xml({ urlset }, { compact: true }), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
