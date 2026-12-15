import { z } from "zod";

export const PageMetadataSchema = z.object({
  title: z.string().optional(),
  pageTitle: z.string().optional(),
  slug: z.union([z.string(), z.array(z.string())]).optional(),
  name: z.string().optional(),
  themeColor: z.string().optional(),
  description: z.string().optional(),
  icons: z
    .object({
      icon: z.string().optional(),
      apple: z.string().optional(),
    })
    .optional(),
});

export const PageEntrySchema = z.object({
  $resource: z.string().optional(),
  $version: z.string().optional(),
  metadata: PageMetadataSchema.optional(),
  metaData: PageMetadataSchema.optional(),
  data: z.record(z.string(), z.any()).optional(),
});

export type PageMetadata = z.infer<typeof PageMetadataSchema>;
export type PageEntry = z.infer<typeof PageEntrySchema>;
