import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export function blogCollection(loaderOptions = {}) {
  return defineCollection({
    loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}", ...loaderOptions }),
    schema: ({ image }) => z.preprocess(value => {
      if (value && typeof value === "object" && "date" in value && !("pubDate" in value)) {
        return { ...value, pubDate: value.date };
      }
      return value;
    }, z.object({
      title: z.string(),
      description: z.string().optional(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      heroImage: image().optional(),
      author: z.string().optional(),
      hero: z.string().optional(),
      weight: z.number().optional(),
      tags: z.array(z.string()).default([]),
      categories: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    })),
  });
}
