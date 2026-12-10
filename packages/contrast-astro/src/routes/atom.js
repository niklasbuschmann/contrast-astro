import { blogFeed } from "../lib/feed.js";

export async function GET({ site }) {
  const feed = await blogFeed(site);
  return new Response(feed.atom1(), { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
