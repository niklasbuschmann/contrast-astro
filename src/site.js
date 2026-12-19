import { visit } from "unist-util-visit";

export const route = path => import.meta.env.BASE_URL.replace(/\/$/, "") + path;

// Unlike theme routes, user links may already include the deployment base.
export function url(path, base = import.meta.env?.BASE_URL ?? "/") {
  base = base.replace(/\/$/, "");
  const [name] = path.split(/[?#]/, 1);
  return /^\/(?!\/)/.test(path) && name !== base && !name.startsWith(base + "/") ? base + path : path;
}

export function rewriteLinks(tree, resolve) {
  visit(tree, "element", ({ properties }) => {
    for (const key of ["href", "src", "poster"]) {
      if (typeof properties[key] === "string") properties[key] = resolve(properties[key]);
    }
  });
}

export default __CONTRAST_SITE__;