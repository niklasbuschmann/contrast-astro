// Route paths are always relative to the application, even when postBase and Astro's base coincide.
export function routeUrl(path) {
  return import.meta.env.BASE_URL.replace(/\/$/, "") + path;
}

export function url(path) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  if (!path.startsWith("/") || path.startsWith("//") || (base && (path === base || path.startsWith(base + "/")))) return path;
  return base + path;
}
