import { lastModified, postIndex } from "./posts.js";
import { route } from "./url.js";

const esc = s => s.replaceAll("&", "&amp;");

export async function GET({ site: origin }) {
  const posts = await postIndex();
  const link = path => new URL(route(path.replace(/\/?$/, "/")), origin).href;
  const pages = site.routes.filter(r => r.type === "page" && r.prerender && !["/404", "/500"].includes(r.route));
  const urls = new Map(pages.map(r => [link(r.route)]));
  for (const p of posts) urls.set(p.permalink, p.updatedDate ?? p.date);
  if (posts.length) urls.set(link("/"), lastModified(posts));

  const items = Array.from(urls, ([loc, d]) => `<url><loc>${esc(loc)}</loc>${d ? `<lastmod>${d.toISOString()}</lastmod>` : ""}</url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://sitemaps.org">${items}</urlset>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}