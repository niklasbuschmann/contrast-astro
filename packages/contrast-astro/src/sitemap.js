import xml from "xml-js";
import { lastModified, postIndex, staticRoutes } from "./posts.js";
import { route } from "./site.js";

export async function GET({ site }) {
  const posts = await postIndex();
  const link = path => new URL(route(path.replace(/\/?$/, "/")), site).href;
  const pages = staticRoutes().filter(r => r.type === "page" && r.prerender && !["/404", "/500"].includes(r.route));
  const urls = new Map(pages.map(r => [link(r.route)]));
  for (const p of posts) urls.set(p.permalink, p.updatedDate ?? p.date);
  if (posts.length) urls.set(link("/"), lastModified(posts));
  const url = Array.from(urls, ([loc, date]) => date ? { loc, lastmod: date.toISOString() } : { loc });
  const urlset = { _attributes: { xmlns: "http://www.sitemaps.org/schemas/sitemap/0.9" }, url };
  return new Response(xml.js2xml({ urlset }, { compact: true }), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
