import { z } from "zod";
import type { SettingGroupDescriptor } from "@/schemas/common.schema";

export const VercelTargetSchema = z.object({
  rootDirectory: z.string().min(1),
  framework: z.string().default("astro"),
  installCommand: z.string().min(1),
  buildCommand: z.string().min(1),
  outputDirectory: z.string().optional(),
  nodeVersion: z.string().optional(),
});

export const VercelConfigSchema = z.object({
  site: VercelTargetSchema,
  admin: VercelTargetSchema.extend({
    url: z.string().url(),
  }),
});

export type VercelConfig = z.infer<typeof VercelConfigSchema>;

export const vercelGroupDescriptor: SettingGroupDescriptor<typeof VercelConfigSchema> = {
  id: "vercel",
  label: "Vercel Deployment",
  description: "Vercel project build settings synced to source/vercel.json and admin/vercel.json.",
  confFile: "code/confs/vercel.edn",
  schema: VercelConfigSchema,
  fields: [
    { key: "site.rootDirectory", label: "Site Root Directory", type: "string", required: true },
    { key: "site.buildCommand", label: "Site Build Command", type: "string", required: true },
    { key: "site.outputDirectory", label: "Site Output Directory", type: "string", required: true },
    { key: "admin.rootDirectory", label: "Admin Root Directory", type: "string", required: true },
    { key: "admin.url", label: "Admin Deployment URL", type: "url", required: true },
    { key: "admin.buildCommand", label: "Admin Build Command", type: "string", required: true },
  ],
};
