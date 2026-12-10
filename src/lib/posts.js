import { getCollection, render } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { toText } from "hast-util-to-text";
import { visit } from "unist-util-visit";
import { url } from "./urls.js";

function rewriteLinks(tree, resolve) {
  visit(tree, "element", ({ properties }) => {
    for (const attr of ["href", "src", "poster"]) {
      const value = properties[attr];
      if (typeof value === "string" && value) properties[attr] = resolve(value);
    }
  });
}

async function preparePost(entry, container) {
  const href = url(`/${entry.id}/`);
  const permalink = new URL(href, import.meta.env.SITE).href;
  // Astro resolves local Markdown images when rendering the Content component.
  const { Content } = await render(entry);
  const tree = fromHtml(await container.renderToString(Content), { fragment: true });

  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  rewriteLinks(tree, value => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) return value;
    if (base && (value === base || value.startsWith(base + "/"))) return value;
    if (value.startsWith("/")) return url(value);
    const target = new URL(value, permalink);
    return target.pathname + target.search + target.hash;
  });

  const end = tree.children.findIndex(node => node.type === "comment" && node.value.trim() === "more");
  const excerpt = end < 0
    ? tree.children.filter(node => node.type === "element").slice(0, 1)
    : tree.children.slice(0, end);
  const html = toHtml(tree);
  const summary = toHtml(excerpt);
  const text = toText(tree).replace(/\s+/g, " ").trim();

  rewriteLinks(tree, value => new URL(value, permalink).href);
  return { ...entry.data, id: entry.id, href, permalink, html, excerpt: summary, text, feedHtml: toHtml(tree) };
}

async function collectPosts() {
  const entries = await getCollection("posts", ({ data }) => !data.draft);
  entries.sort((a, b) => b.data.date - a.data.date || a.id.localeCompare(b.id));
  const container = await AstroContainer.create();
  return Promise.all(entries.map(entry => preparePost(entry, container)));
}

let productionPosts;
export function posts() {
  // Dev requests must see Markdown edits and changes to imported images.
  if (import.meta.env.DEV) return collectPosts();
  return productionPosts ??= collectPosts();
}
