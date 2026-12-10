import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import site from "../src/site.js";

const dist = new URL("../dist/", import.meta.url);
const read = path => readFile(new URL(path, dist), "utf8");

test("configured menu icons resolve to published SVG symbols", async () => {
  const sprite = await read("assets/fontawesome/icons.svg");
  const home = await read("index.html");
  const catalog = JSON.parse(await readFile(new URL("../src/data/icon-symbols.json", import.meta.url)));
  assert.match(sprite, /^<svg\b/);
  const items = [...site.navigation, ...site.external, ...site.footer];
  for (const { icon, action } of items) {
    if (action || !Object.hasOwn(catalog, icon)) continue;
    assert.ok(sprite.includes(`<symbol id="${icon}"`), icon);
    assert.ok(home.includes(`/assets/fontawesome/icons.svg#${icon}"`), icon);
  }
});

test("each search result points to a built post and an Atom entry", async () => {
  const entries = JSON.parse(await read("search.json"));
  const home = await read("index.html");
  const canonical = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]);
  const feed = await read("feed.xml");
  for (const post of entries) {
    const target = new URL(post.url, canonical);
    assert.equal(target.origin, canonical.origin);
    assert.ok(target.pathname.startsWith(canonical.pathname));
    const local = decodeURIComponent(target.pathname.slice(canonical.pathname.length));
    assert.match(await read(local + "index.html"), /<article>/);
    assert.ok(feed.includes(`<id>${target.href}</id>`), target.href);
  }
});
