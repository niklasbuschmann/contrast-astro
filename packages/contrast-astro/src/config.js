export function siteConfig({ postBase = "/", ...options } = {}) {
  postBase = normalizePostBase(postBase);
  return {
    title: "Contrast",
    author: "",
    description: "A minimal blog theme for Astro.",
    postBase,
    lang: "en",
    style: "frame", // frame, index, or minimal
    dateFormat: { month: "long", day: "2-digit", year: "numeric" },
    navigation: [
      { title: "Archive", url: postBase },
      { title: "About", url: "/about/" },
    ],
    external: [
      { title: "Toggle color scheme", action: "toggle" },
      { title: "GitHub", url: "https://github.com/niklasbuschmann/contrast-astro", icon: "github" },
      { title: "Subscribe", url: "/feed.xml", icon: "rss" },
      { title: "Search posts", action: "search" },
    ],
    footer: [],
    ...options,
  };
}

function normalizePostBase(value) {
  if (typeof value !== "string" || !/^\/(?:[\p{L}\p{N}._~-]+\/)*[\p{L}\p{N}._~-]*$/u.test(value)
      || value.split("/").some(segment => segment === "." || segment === "..")) {
    throw new TypeError('postBase must be an absolute URL path such as "/", "/blog/" or "/notes/articles/".');
  }
  return value.endsWith("/") ? value : value + "/";
}
