import { Feed } from "feed";
import { posts } from "../lib/posts.js";
import { url } from "../lib/urls.js";
import site from "../site.js";

export async function GET({ site: origin }) {
  const entries = await posts();
  const home = new URL(url("/"), origin).href;
  const self = new URL("feed.xml", home).href;
  const feed = new Feed({
    title: site.title, description: site.description, id: home, link: home,
    author: { name: site.author }, language: site.lang, copyright: site.author,
    updated: entries[0]?.date || new Date(0), feedLinks: { atom: self },
  });
  for (const post of entries) {
    feed.addItem({
      title: post.title, id: post.permalink, link: post.permalink, date: post.date,
      description: post.description, author: [{ name: post.author || site.author }], content: post.feedHtml,
    });
  }
  return new Response(feed.atom1(), { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
