import { getCollection } from "astro:content";
import { FetchState } from "astro/fetch";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { toText } from "hast-util-to-text";
import site, { rewriteLinks, route, url } from "./site.js";

export const staticRoutes = () => site.routes;
export const lastModified = entries => entries.reduce((last, { updatedDate, date }) => {
  const modified = updatedDate ?? date;
  return last > modified ? last : modified;
}, undefined);

function cached(load) {
  let result;
  return import.meta.env.DEV ? load : () => result ??= load();
}

export const postIndex = cached(async () => {
  const entries = await getCollection("blog", ({ data }) => !data.draft);
  const reserved = new Set(site.routes.map(r => r.route));
  return entries.map(entry => {
    const { id, data } = entry;
    const path = site.postBase + id;
    if (reserved.has(path)) throw new Error(`Post "${id}" conflicts with the existing route ${path}.`);
    const href = route(path + "/");
    const permalink = new URL(href, import.meta.env.SITE).href;
    return { ...data, id, entry, href, permalink, date: data.pubDate, view: {} };
  }).sort((a, b) => b.date - a.date || (a.weight ?? 0) - (b.weight ?? 0) || a.id.localeCompare(b.id));
});

async function postBody({ entry: { rendered }, permalink }, view) {
  if (view.body != null) return view.body;
  if (rendered && !rendered.metadata?.imagePaths?.length) return rendered.html;

  // MDX and local images need Astro's renderer. Reuse the page when its route runs later.
  const state = new FetchState(new Request(permalink));
  state.locals.contrastView = view;
  view.page = state.rewrite(state.url);
  const response = await view.page;
  if (import.meta.env.DEV) await response.text();
  if (!response.ok || view.body == null) throw new Error(`Could not render ${permalink} (${response.status})`);
  return view.body;
}

async function prepare({ view, ...post }) {
  const html = await postBody(post, view);
  const { permalink } = post;
  const tree = fromHtml(html, { fragment: true });
  const text = toText(tree).replace(/\s+/g, " ").trim();
  rewriteLinks(tree, path => new URL(url(path), permalink).href);
  const feedHtml = toHtml(tree);
  const end = tree.children.findIndex(n => n.type === "comment" && n.value.trim() === "more");
  if (end < 0) {
    const first = tree.children.find(n => n.type === "element");
    tree.children = first ? [first] : [];
  } else {
    tree.children = tree.children.slice(0, end);
  }
  const { origin } = new URL(permalink);
  rewriteLinks(tree, href => href.startsWith(origin + "/") ? href.slice(origin.length) : href);
  return { ...post, html, text, feedHtml, excerpt: toHtml(tree), hasMath: html.includes('class="katex') };
}

export const posts = cached(async () => Promise.all((await postIndex()).map(prepare)));
