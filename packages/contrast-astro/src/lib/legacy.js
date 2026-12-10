import { posts } from "./posts.js";

export async function getStaticPaths() {
  const entries = await posts();
  return entries.filter(post => !["blog", "about", "archive", "404", "welcome-to-jekyll"].includes(post.id) && !post.id.startsWith("blog/"))
    .map(post => ({ params: { slug: post.id }, props: { href: post.href } }));
}

export function GET({ props, redirect }) {
  return redirect(props.href, 301);
}
