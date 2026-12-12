export { url, rewriteLinks } from "./links.js";
export const route = path => import.meta.env.BASE_URL.replace(/\/$/, "") + path;
export default __CONTRAST_SITE__;
