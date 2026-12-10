import { getCollection } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { toText } from "hast-util-to-text";
import { visit } from "unist-util-visit";
import { manifest } from "virtual:astro:manifest";
import PostDocument from "../layouts/PostDocument.astro";
import site from "virtual:contrast/site";
import { reserved } from "virtual:contrast/routes";
import { routeUrl, url } from "./urls.js";

function rewriteLinks(tree, resolve) {
  visit(tree, "element", ({ properties }) => {
    for (const attr of ["href", "src", "poster"]) {
      const value = properties[attr];
      if (typeof value === "string" && value) properties[attr] = resolve(value);
    }
  });
}

async function preparePost(entry, container) {
  const path = site.postBase + entry.id;
  if (reserved.includes(path)) throw new Error(`Post "${entry.id}" conflicts with the existing route ${path}.`);
  const href = routeUrl(path + "/");
  const permalink = new URL(href, import.meta.env.SITE).href;
  // Render in the post's own URL context and keep any head assets from MDX components.
  const document = await container.renderToString(PostDocument, {
    partial: false, props: { entry }, params: { slug: entry.id }, request: new Request(permalink),
  });
  const root = fromHtml(document);
  const elements = root.children.find(node => node.tagName === "html").children;
  const head = toHtml(elements.find(node => node.tagName === "head").children);
  const body = elements.find(node => node.tagName === "body");
  const html = toHtml(body.children);

  rewriteLinks(body, value => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) return value;
    if (value.startsWith("/")) return url(value);
    const target = new URL(value, permalink);
    return target.pathname + target.search + target.hash;
  });

  const end = body.children.findIndex(node => node.type === "comment" && node.value.trim() === "more");
  const excerpt = end < 0
    ? body.children.filter(node => node.type === "element").slice(0, 1)
    : body.children.slice(0, end);
  const hasMath = html.includes('class="katex');
  const summary = toHtml(excerpt);
  const text = toText(body).replace(/\s+/g, " ").trim();

  rewriteLinks(body, value => new URL(value, permalink).href);
  return {
    ...entry.data, date: entry.data.pubDate, entry, id: entry.id, href, permalink,
    html, head, hasMath, excerpt: summary, text, feedHtml: toHtml(body.children),
  };
}

async function collectPosts() {
  const entries = await getCollection("blog", ({ data }) => !data.draft);
  entries.sort((a, b) => b.data.pubDate - a.data.pubDate || (a.data.weight ?? 0) - (b.data.weight ?? 0) || a.id.localeCompare(b.id));
  const container = await AstroContainer.create({
    // Give each container its own route list and the site's compiled asset map.
    manifest: { ...manifest, routes: [] }, renderers: manifest.renderers,
    resolve(id) {
      const file = manifest.entryModules[id];
      if (!file) {
        if (import.meta.env.DEV) return url(id);
        if (id === "astro:scripts/before-hydration.js" || file === "") return "";
        throw new Error(`Missing built asset for ${id}`);
      }
      if (file.startsWith("data:")) return file;
      const prefix = manifest.assetsPrefix;
      const path = typeof prefix === "object" ? prefix[file.split(".").pop()] ?? prefix.fallback : prefix;
      return (path || manifest.base).replace(/\/$/, "") + "/" + file;
    },
  });
  return Promise.all(entries.map(entry => preparePost(entry, container)));
}

let productionPosts;
export function posts() {
  // Dev requests must see Markdown edits and changes to imported images.
  if (import.meta.env.DEV) return collectPosts();
  return productionPosts ??= collectPosts();
}
