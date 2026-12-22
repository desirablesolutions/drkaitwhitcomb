import { z } from "zod";
import { LinkSchema, ImageRefSchema, type SettingGroupDescriptor } from "@/schemas/common.schema";

export const HeaderConfigSchema = z.object({
  favicon: z.object({
    image: ImageRefSchema,
  }),
  links: z.array(LinkSchema),
});

export type HeaderConfig = z.infer<typeof HeaderConfigSchema>;

export const headerGroupDescriptor: SettingGroupDescriptor<typeof HeaderConfigSchema> = {
  id: "header",
  label: "Header",
  description: "Top navigation bar logo and links.",
  confFile: "code/confs/header.edn",
  schema: HeaderConfigSchema,
  fields: [
    { key: "favicon.image", label: "Logo / Favicon Image", type: "object", required: true },
    { key: "links", label: "Header Links", type: "array", required: true },
  ],
};
