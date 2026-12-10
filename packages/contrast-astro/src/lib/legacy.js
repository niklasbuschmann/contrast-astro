import site from "virtual:contrast/site";
import { reserved } from "virtual:contrast/routes";
import { posts } from "./posts.js";

export async function getStaticPaths() {
  const entries = await posts();
  return entries.filter(post => !reserved.includes("/" + post.id) && !("/" + post.id + "/").startsWith(site.postBase))
    .map(post => ({ params: { slug: post.id }, props: { href: post.href } }));
}

export function GET({ props, redirect }) {
  return redirect(props.href, 301);
}
