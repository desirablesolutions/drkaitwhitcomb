import { z } from "zod";
import type { SettingGroupDescriptor } from "@/schemas/common.schema";

export const AdminConfigSchema = z.object({
  enabled: z.boolean().default(true),
  route: z.string().default("/admin"),
  cmsUrl: z.string().min(1),
  title: z.string().default("Admin"),
  contentDir: z.string().default("code/content"),
  confsDir: z.string().default("code/confs"),
  schemasDir: z.string().default("code/schemas"),
});

export type AdminConfig = z.infer<typeof AdminConfigSchema>;

export const adminGroupDescriptor: SettingGroupDescriptor<typeof AdminConfigSchema> = {
  id: "admin",
  label: "Admin CMS",
  description: "Serverless Pageel CMS connection and route settings.",
  confFile: "code/confs/admin.edn",
  schema: AdminConfigSchema,
  fields: [
    { key: "enabled", label: "Enabled", type: "boolean", required: true },
    { key: "route", label: "Admin Route", type: "string", required: true },
    { key: "cmsUrl", label: "CMS Backend URL", type: "url", required: true },
    { key: "title", label: "Page Title", type: "string", required: true },
    { key: "contentDir", label: "Content Directory", type: "string" },
    { key: "confsDir", label: "Configs Directory", type: "string" },
    { key: "schemasDir", label: "Schemas Directory", type: "string" },
  ],
};
