import { z } from "zod";
import { LinkSchema, type SettingGroupDescriptor } from "@/schemas/common.schema";

export const NavigatorConfigSchema = z.object({
  actions: z.array(LinkSchema),
});

export type NavigatorConfig = z.infer<typeof NavigatorConfigSchema>;

export const navigatorGroupDescriptor: SettingGroupDescriptor<typeof NavigatorConfigSchema> = {
  id: "navigator",
  label: "Navigator",
  description: "Mobile slide-out navigation drawer actions.",
  confFile: "code/confs/navigator.edn",
  schema: NavigatorConfigSchema,
  fields: [
    { key: "actions", label: "Navigation Actions", type: "array", required: true },
  ],
};
