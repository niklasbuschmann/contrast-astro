import { getCollection } from "astro:content";
import { FetchState, pages } from "astro/fetch";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { toText } from "hast-util-to-text";
import site from "../site.js";
import { rewriteLinks, routeUrl, url } from "./urls.js";

export const staticRoutes = () => site.routes;

// Share work across static routes, but always read fresh content in development.
function oncePerBuild(load) {
  let result;
  return import.meta.env.DEV ? load : () => result ??= load();
}

export const postIndex = oncePerBuild(async () => {
  const entries = await getCollection("blog", ({ data }) => !data.draft);
  const reserved = new Set(site.routes.map(route => route.route));
  return entries.map(entry => {
    const path = site.postBase + entry.id;
    if (reserved.has(path)) throw new Error(`Post "${entry.id}" conflicts with the existing route ${path}.`);
    const href = routeUrl(path + "/");
    const permalink = new URL(href, import.meta.env.SITE).href;
    return { ...entry.data, date: entry.data.pubDate, entry, id: entry.id, href, permalink, view: {} };
  }).sort((a, b) => b.date - a.date || (a.weight ?? 0) - (b.weight ?? 0) || a.id.localeCompare(b.id));
});

// MDX and local images need Astro's page renderer. If a feed gets here first,
// render the route in-process and keep its response for the static page.
async function postBody({ entry, permalink }, view) {
  if (view.body) return view.body;
  if (entry.rendered && !entry.rendered.metadata?.imagePaths?.length) return entry.rendered.html;
  const state = new FetchState(new Request(site.trailingSlash ? permalink : permalink.slice(0, -1)));
  state.locals.contrastView = view;
  view.page = pages(state);
  const response = await view.page;
  if (import.meta.env.DEV) await response.text();
  if (!response.ok || !view.body) throw new Error(`Could not render ${permalink} (${response.status})`);
  return view.body;
}

async function preparePost({ view, ...post }) {
  const html = await postBody(post, view);
  const body = fromHtml(html, { fragment: true });
  const text = toText(body).replace(/\s+/g, " ").trim();

  // Feed links are absolute. Keep same-site links relative to the root in excerpts.
  const { origin } = new URL(post.permalink);
  rewriteLinks(body, value => new URL(url(value), post.permalink).href);
  const feedHtml = toHtml(body);
  const end = body.children.findIndex(node => node.type === "comment" && node.value.trim() === "more");
  body.children = end < 0
    ? body.children.filter(node => node.type === "element").slice(0, 1)
    : body.children.slice(0, end);
  rewriteLinks(body, href => href.startsWith(origin + "/") ? href.slice(origin.length) : href);
  return { ...post, html, hasMath: html.includes('class="katex'), excerpt: toHtml(body), text, feedHtml };
}

export const posts = oncePerBuild(async () => Promise.all((await postIndex()).map(preparePost)));

export function lastModified(entries) {
  return entries.reduce((latest, post) => {
    const date = post.updatedDate ?? post.date;
    return latest && latest > date ? latest : date;
  }, undefined);
}
