import { visit } from "unist-util-visit";

// A route belongs to the site even when its first segment matches the deployment base.
export const routeUrl = (path, base = import.meta.env.BASE_URL) => base.replace(/\/$/, "") + path;

export function url(path, base = import.meta.env.BASE_URL) {
  const prefix = base.replace(/\/$/, "");
  if (!prefix || !path.startsWith("/") || path.startsWith("//")) return path;
  const [pathname] = path.split(/[?#]/, 1);
  return pathname === prefix || pathname.startsWith(prefix + "/") ? path : prefix + path;
}

export function rewriteLinks(tree, resolve) {
  visit(tree, "element", ({ properties }) => {
    for (const key of ["href", "src", "poster"]) {
      if (typeof properties[key] === "string" && properties[key]) properties[key] = resolve(properties[key]);
    }
  });
}
