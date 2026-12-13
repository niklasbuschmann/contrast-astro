export function siteConfig({ postBase = "/", ...options } = {}) {
  if (typeof postBase !== "string" || !/^\/(?:[\p{L}\p{N}._~-]+\/)*[\p{L}\p{N}._~-]*$/u.test(postBase)
      || postBase.split("/").some(part => part === "." || part === "..")) {
    throw new TypeError('postBase must be an absolute URL path such as "/" or "/blog/".');
  }
  postBase = postBase.replace(/\/?$/, "/");
  return {
    title: "Contrast", description: "A minimal blog theme for Astro.", author: "", lang: "en", postBase,
    style: "frame", dateFormat: { month: "long", day: "2-digit", year: "numeric" },
    navigation: [{ title: "Archive", url: postBase }, { title: "About", url: "/about/" }],
    external: [
      { title: "Toggle color scheme", action: "toggle" },
      { title: "GitHub", url: "https://github.com/niklasbuschmann/contrast-astro", icon: "github-fill" },
      { title: "Subscribe", url: "/rss.xml", icon: "rss" },
      { title: "Search posts", action: "search" },
    ],
    footer: [], ...options,
  };
}
