import { posts } from "./posts.js";

export async function GET() {
  const entries = await posts();
  return Response.json(entries.map(({ title, date, href, categories = [], tags = [], text }) => ({
    title, date, url: href, categories, tags, content: text,
  })));
}
