import { Feed } from "feed";
import { lastModified, posts } from "./posts.js";
import { url } from "./urls.js";
import site from "../site.js";

export async function blogFeed(origin) {
  const entries = await posts();
  const home = new URL(url("/"), origin).href;
  const feed = new Feed({
    title: site.title, description: site.description, id: home, link: home,
    author: { name: site.author }, language: site.lang, copyright: site.author,
    updated: lastModified(entries) ?? new Date(0),
    feedLinks: { atom: new URL("feed.xml", home).href, rss: new URL("rss.xml", home).href },
  });
  for (const post of entries) {
    feed.addItem({
      title: post.title, id: post.permalink, link: post.permalink, date: post.updatedDate ?? post.date, published: post.date,
      description: post.description, author: [{ name: post.author || site.author }], content: post.feedHtml,
    });
  }
  return feed;
}
