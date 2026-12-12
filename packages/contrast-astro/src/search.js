import { posts } from "./posts.js";

// Keep snippets safe to highlight without breaking searches for ordinary ampersands.
const escape = text => text.replace(/&(?=#|\w+;)/g, "&amp;").replaceAll("<", "&lt;");

export async function GET() {
  return Response.json((await posts()).map(({ title, date, permalink, categories, tags, text }) => ({
    title: escape(title), date, categories, tags, content: escape(text),
    url: new URL(permalink).pathname.replaceAll("'", "%27").replaceAll("&", "&amp;"),
  })));
}
