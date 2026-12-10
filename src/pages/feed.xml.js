import { blogFeed } from "contrast-astro/feed";

export async function GET({ site }) {
  const feed = await blogFeed(site);
  return new Response(feed.atom1(), { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
