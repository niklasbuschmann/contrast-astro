import { Feed } from "feed";
import { lastModified, posts } from "./posts.js";
import { url } from "./urls.js";
import site from "../site.js";

export async function blogFeed(origin, type = "atom") {
  const entries = await posts();
  const home = new URL(url("/"), origin).href;
  const feed = new Feed({
    title: site.title, description: site.description, id: home, link: home,
    author: { name: site.author }, language: site.lang, copyright: site.author,
    updated: lastModified(entries) ?? new Date(0),
    feedLinks: { atom: home + "feed.xml", rss: home + "rss.xml" },
  });
  for (const post of entries) {
    feed.addItem({
      title: post.title, id: post.permalink, link: post.permalink, date: post.updatedDate ?? post.date, published: post.date,
      description: type === "rss" ? post.feedHtml : post.description,
      author: [{ name: post.author || site.author }], content: post.feedHtml,
    });
  }
  return feed;
}

export async function GET({ site, url: { pathname } }) {
  const type = /\/rss\.xml\/?$/.test(pathname) ? "rss" : "atom";
  const feed = await blogFeed(site, type);
  const body = type === "rss" ? feed.rss2() : feed.atom1();
  return new Response(body, { headers: { "Content-Type": `application/${type}+xml; charset=utf-8` } });
}
