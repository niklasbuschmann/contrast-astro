export function url(path) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  if (!path.startsWith("/") || path.startsWith("//") || (base && (path === base || path.startsWith(base + "/")))) return path;
  return base + path;
}
