import { getCollection } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { toText } from "hast-util-to-text";
import { manifest } from "virtual:astro:manifest";
import PostDocument from "../layouts/PostDocument.astro";
import site from "../site.js";
import { rewriteLinks, routeUrl, url } from "./urls.js";

export function staticRoutes() {
  return manifest.routes.map(({ routeData }) => routeData).filter(route => route.pathname);
}

async function preparePost(entry, container, reserved) {
  const path = site.postBase + entry.id;
  if (reserved.has(path)) throw new Error(`Post "${entry.id}" conflicts with the existing route ${path}.`);
  const href = routeUrl(path + "/");
  const permalink = new URL(href, import.meta.env.SITE);
  // Render in the post's own URL context and keep any head assets from MDX components.
  const document = await container.renderToString(PostDocument, {
    partial: false, props: { entry }, params: { slug: entry.id }, request: new Request(permalink),
  });
  const root = fromHtml(document);
  const { children } = root.children.find(node => node.tagName === "html");
  const head = toHtml(children.find(node => node.tagName === "head").children);
  const body = children.find(node => node.tagName === "body");
  const html = toHtml(body.children);

  const text = toText(body).replace(/\s+/g, " ").trim();

  // Feeds are read off-site; excerpts on the homepage should navigate within the current site.
  rewriteLinks(body, value => new URL(url(value), permalink).href);
  const feedHtml = toHtml(body.children);
  const end = body.children.findIndex(node => node.type === "comment" && node.value.trim() === "more");
  const excerpt = { type: "root", children: end < 0
    ? body.children.filter(node => node.type === "element").slice(0, 1)
    : body.children.slice(0, end) };
  rewriteLinks(excerpt, value => {
    const link = new URL(value);
    return link.origin === permalink.origin ? link.pathname + link.search + link.hash : value;
  });

  return {
    ...entry.data, date: entry.data.pubDate, entry, id: entry.id, href, permalink: permalink.href,
    html, head, hasMath: html.includes('class="katex'), excerpt: toHtml(excerpt), text, feedHtml,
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
  const reserved = new Set(staticRoutes().map(route => route.route));
  return Promise.all(entries.map(entry => preparePost(entry, container, reserved)));
}

let productionPosts;
export function posts() {
  // Dev requests must see Markdown edits and changes to imported images.
  if (import.meta.env.DEV) return collectPosts();
  return productionPosts ??= collectPosts();
}

export function lastModified(entries) {
  return entries.reduce((latest, post) => {
    const date = post.updatedDate ?? post.date;
    return latest && latest > date ? latest : date;
  }, undefined);
}
