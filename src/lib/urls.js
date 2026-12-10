export function url(path) {
  return path.startsWith("/") && !path.startsWith("//")
    ? import.meta.env.BASE_URL.replace(/\/$/, "") + path
    : path;
}
