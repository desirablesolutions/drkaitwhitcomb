import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const pages = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./code/content/pages" }),
  schema: z.object({
    $resource: z.string().optional(),
    $version: z.string().optional(),
    metadata: z.record(z.string(), z.any()).optional(),
    metaData: z.record(z.string(), z.any()).optional(),
    data: z.record(z.string(), z.any()).optional(),
  }),
});

const resources = defineCollection({
  loader: glob({ pattern: "**/*.mdoc", base: "./code/content/resources" }),
  schema: z.object({
    title: z.string(),
  }),
});

export const collections = { pages, resources };
