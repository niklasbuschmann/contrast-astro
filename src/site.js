export const route = path => import.meta.env.BASE_URL.replace(/\/$/, "") + path;

export function url(path, base = import.meta.env?.BASE_URL ?? "/") {
  base = base.replace(/\/$/, "");
  const [name] = path.split(/[?#]/, 1);
  return /^\/(?!\/)/.test(path) && name !== base && !name.startsWith(base + "/") ? base + path : path;
}

export function rewriteLinks(node, resolve) {
  if (node.type === "element") {
    for (const key of ["href", "src", "poster"]) {
      if (typeof node.properties?.[key] === "string") node.properties[key] = resolve(node.properties[key]);
    }
  }
  node.children?.forEach(child => rewriteLinks(child, resolve));
}

export default typeof __CONTRAST_SITE__ !== "undefined" ? __CONTRAST_SITE__ : undefined;
