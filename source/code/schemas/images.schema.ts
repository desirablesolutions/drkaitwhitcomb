import { z } from "zod";
import type { SettingGroupDescriptor } from "@/schemas/common.schema";

export const ImagesConfigSchema = z.record(z.string(), z.string().min(1));

export type ImagesConfig = z.infer<typeof ImagesConfigSchema>;

export const imagesGroupDescriptor: SettingGroupDescriptor<typeof ImagesConfigSchema> = {
  id: "images",
  label: "Images",
  description: "Named image asset registry referenced via @images.<key> macros.",
  confFile: "code/confs/images.edn",
  schema: ImagesConfigSchema,
  fields: [
    { key: "map", label: "Office Map", type: "url" },
    { key: "nature", label: "Nature Banner", type: "url" },
    { key: "overlooking", label: "Bookshelf", type: "url" },
    { key: "flowers", label: "Flowers", type: "url" },
    { key: "office", label: "Office Chairs", type: "url" },
    { key: "profile", label: "Profile Portrait", type: "url" },
    { key: "landscape", label: "Landscape", type: "url" },
  ],
};
