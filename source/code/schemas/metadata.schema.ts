import { z } from "zod";
import type { SettingGroupDescriptor } from "@/schemas/common.schema";

export const MetadataConfigSchema = z.object({
  siteName: z.string().min(1),
  siteUrl: z.string().url(),
  defaultDescription: z.string().min(1),
  locale: z.string().default("en"),
});

export type MetadataConfig = z.infer<typeof MetadataConfigSchema>;

export const metadataGroupDescriptor: SettingGroupDescriptor<typeof MetadataConfigSchema> = {
  id: "metadata",
  label: "Site Metadata",
  description: "Global SEO and site identity metadata.",
  confFile: "code/confs/metadata.edn",
  schema: MetadataConfigSchema,
  fields: [
    { key: "siteName", label: "Site Name", type: "string", required: true },
    { key: "siteUrl", label: "Site URL", type: "url", required: true },
    { key: "defaultDescription", label: "Default Description", type: "string", required: true },
    { key: "locale", label: "Locale", type: "string" },
  ],
};
