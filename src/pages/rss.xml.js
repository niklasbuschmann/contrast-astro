import { blogFeed } from "contrast-astro/feed";

export async function GET({ site }) {
  const feed = await blogFeed(site);
  return new Response(feed.rss2(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
