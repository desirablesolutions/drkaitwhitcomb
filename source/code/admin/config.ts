import adminConf from "@/confs/admin.edn";
import { AdminConfigSchema, settingGroupDescriptors, type AdminConfig } from "@/schemas";

export function getAdminConfig(): AdminConfig {
  const parsed = AdminConfigSchema.parse(adminConf);
  const envUrl =
    import.meta.env.PUBLIC_PAGEEL_CMS_URL ||
    (typeof process !== "undefined" ? process.env.PUBLIC_PAGEEL_CMS_URL : undefined);
  return {
    ...parsed,
    cmsUrl: envUrl && envUrl.length > 0 ? envUrl : parsed.cmsUrl,
  };
}

export function getAdminManifest() {
  return {
    admin: getAdminConfig(),
    groups: Object.values(settingGroupDescriptors).map(({ id, label, description, confFile, fields }) => ({
      id,
      label,
      description,
      confFile,
      fields,
    })),
  };
}
