import { posts } from "./posts.js";

// The shared script inserts titles and snippets into HTML. Keep ordinary ampersands searchable.
const searchText = text => text.replace(/&(?=#|\w+;)/g, "&amp;").replaceAll("<", "&lt;");

export async function GET() {
  const entries = await posts();
  return Response.json(entries.map(({ title, date, permalink, categories, tags, text }) => ({
    title: searchText(title), date, categories, tags, content: searchText(text),
    url: new URL(permalink).pathname.replaceAll("'", "%27").replaceAll("&", "&amp;"),
  })));
}
