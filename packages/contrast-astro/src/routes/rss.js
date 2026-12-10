import { blogFeed } from "../lib/feed.js";

export async function GET({ site }) {
  const feed = await blogFeed(site);
  return new Response(feed.rss2(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
