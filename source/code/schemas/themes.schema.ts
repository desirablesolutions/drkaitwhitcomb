import { z } from "zod";
import type { SettingGroupDescriptor } from "@/schemas/common.schema";

export const ThemePaletteSchema = z.object({
  font: z.string().min(1),
  colors: z.object({
    primary: z.string().min(1),
    secondary: z.string().min(1),
    tertiary: z.string().min(1),
    quaternary: z.string().min(1),
  }),
});

export const ThemesConfigSchema = z.record(z.string(), ThemePaletteSchema);

export type ThemesConfig = z.infer<typeof ThemesConfigSchema>;

export const themesGroupDescriptor: SettingGroupDescriptor<typeof ThemesConfigSchema> = {
  id: "themes",
  label: "Themes",
  description: "Typography and color palette tokens.",
  confFile: "code/confs/themes.edn",
  schema: ThemesConfigSchema,
  fields: [
    { key: "default.font", label: "Primary Font", type: "string", required: true },
    { key: "default.colors.primary", label: "Primary Color", type: "color", required: true },
    { key: "default.colors.secondary", label: "Secondary Color", type: "color", required: true },
    { key: "default.colors.tertiary", label: "Tertiary Color", type: "color", required: true },
    { key: "default.colors.quaternary", label: "Quaternary Color", type: "color", required: true },
  ],
};
