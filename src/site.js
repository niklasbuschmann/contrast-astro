export default {
  title: "Contrast",
  author: "Niklas Buschmann",
  description: "A minimal blog theme for Astro.",
  lang: "en",
  style: "frame", // frame, index, or minimal
  dateFormat: { month: "long", day: "2-digit", year: "numeric" },
  navigation: [
    { title: "Archive", url: "/archive/" },
    { title: "About", url: "/about/" },
  ],
  external: [
    { title: "Toggle color scheme", action: "toggle" },
    { title: "GitHub", url: "https://github.com/niklasbuschmann/contrast-astro", icon: "github" },
    { title: "Subscribe", url: "/feed.xml", icon: "rss" },
    { title: "Search posts", action: "search" },
  ],
  footer: [],
  comments: { disqusShortname: "", issoUrl: "" },
};
