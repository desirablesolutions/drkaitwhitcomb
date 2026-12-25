import { z } from "zod";
import type { SettingGroupDescriptor } from "@/schemas/common.schema";

export const AuthConfigSchema = z.object({
  page: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
  }),
  header: z.object({
    avatarSrc: z.string().min(1),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    description: z.string().min(1),
    statusChecking: z.string().default("checking"),
  }),
  status: z.object({
    secured: z.string().default("secured"),
    maintenance: z.string().default("maintenance"),
    offline: z.string().default("offline"),
  }),
  panel: z.object({
    heading: z.string().min(1),
    subtitle: z.string().min(1),
    ctaLabel: z.string().min(1),
    ctaArrow: z.string().default("→"),
    themeToggleLabel: z.string().default("Toggle light or dark theme"),
    themeToggleTitle: z.string().default("Toggle theme"),
    footerNote: z.string().min(1),
    authHost: z.string().default("system.desirablesolutions.online"),
    cmsHost: z.string().default("cases.desirablesolutions.online"),
  }),
  footer: z.object({
    backLabel: z.string().min(1),
    backUrl: z.string().default("/"),
    agencyName: z.string().min(1),
    agencyUrl: z.string().url(),
    agencyPrefix: z.string().min(1),
    iconLight: z.string().min(1),
    iconDark: z.string().min(1),
  }),
});

export type AuthConfig = z.infer<typeof AuthConfigSchema>;

export const authGroupDescriptor: SettingGroupDescriptor<typeof AuthConfigSchema> = {
  id: "auth",
  label: "Auth Sign-in Screen",
  description: "Editable user-facing copy, status labels, and icons for /admin.",
  confFile: "code/confs/auth.edn",
  schema: AuthConfigSchema,
  fields: [
    { key: "page", label: "Page Metadata", type: "object", required: true },
    { key: "header", label: "Header Copy & Avatar", type: "object", required: true },
    { key: "status", label: "Gateway Status Labels", type: "object", required: true },
    { key: "panel", label: "Sign-in Card Copy", type: "object", required: true },
    { key: "footer", label: "Footer Copy & Icons", type: "object", required: true },
  ],
};
