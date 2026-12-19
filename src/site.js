export const route = path => import.meta.env.BASE_URL.replace(/\/$/, "") + path;

// Unlike theme routes, user links may already include the deployment base.
export function url(path, base = import.meta.env?.BASE_URL ?? "/") {
  base = base.replace(/\/$/, "");
  const [name] = path.split(/[?#]/, 1);
  return /^\/(?!\/)/.test(path) && name !== base && !name.startsWith(base + "/") ? base + path : path;
}

export default __CONTRAST_SITE__;
