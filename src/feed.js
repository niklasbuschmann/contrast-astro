import { Feed } from "feed";
import { lastModified, posts } from "./posts.js";
import site, { route } from "./site.js";

export async function blogFeed(origin, type = "atom") {
  const entries = await posts();
  const link = new URL(route("/"), origin).href;
  const { title, description, lang, author } = site;
  const feed = new Feed({
    title, description, link, id: link, language: lang, author: { name: author }, copyright: author,
    updated: lastModified(entries) ?? new Date(0), feedLinks: { atom: link + "feed.xml", rss: link + "rss.xml" },
  });
  for (const p of entries) feed.addItem({
    title: p.title, id: p.permalink, link: p.permalink, date: p.updatedDate ?? p.date, published: p.date,
    author: [{ name: p.author || author }], content: p.feedHtml, description: type === "rss" ? p.feedHtml : p.description,
  });
  return feed;
}

export async function GET({ site, url }) {
  const type = /\/rss\.xml\/?$/.test(url.pathname) ? "rss" : "atom";
  const feed = await blogFeed(site, type);
  const headers = { "Content-Type": `application/${type}+xml; charset=utf-8` };
  return new Response(type === "rss" ? feed.rss2() : feed.atom1(), { headers });
}
