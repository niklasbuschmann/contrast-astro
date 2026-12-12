import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const text = z.string().optional();
const labels = z.array(z.string()).default([]);
const withDate = data => data?.date !== undefined ? { pubDate: data.date, ...data } : data;

export function blogCollection(options = {}) {
  return defineCollection({
    loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}", ...options }),
    schema: ({ image }) => z.preprocess(withDate, z.object({
      title: z.string(), description: text, author: text, hero: text, heroImage: image().optional(),
      pubDate: z.coerce.date(), updatedDate: z.coerce.date().optional(), weight: z.number().optional(),
      tags: labels, categories: labels, draft: z.boolean().default(false),
    })),
  });
}
