import { visit } from "unist-util-visit";

// Unlike theme routes, user links may already include the deployment base.
export function url(path, base = import.meta.env.BASE_URL) {
  base = base.replace(/\/$/, "");
  const [name] = path.split(/[?#]/, 1);
  return /^\/(?!\/)/.test(path) && name !== base && !name.startsWith(base + "/") ? base + path : path;
}

export function rewriteLinks(tree, resolve) {
  visit(tree, "element", ({ properties }) => {
    for (const key of ["href", "src", "poster"]) {
      const value = properties[key];
      if (value && typeof value === "string") properties[key] = resolve(value);
    }
  });
}
