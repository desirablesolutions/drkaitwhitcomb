import { adminGroupDescriptor, AdminConfigSchema } from "@/schemas/admin.schema";
import { authGroupDescriptor, AuthConfigSchema } from "@/schemas/auth.schema";
import { footerGroupDescriptor, FooterConfigSchema } from "@/schemas/footer.schema";
import { headerGroupDescriptor, HeaderConfigSchema } from "@/schemas/header.schema";
import { imagesGroupDescriptor, ImagesConfigSchema } from "@/schemas/images.schema";
import { metadataGroupDescriptor, MetadataConfigSchema } from "@/schemas/metadata.schema";
import { navigatorGroupDescriptor, NavigatorConfigSchema } from "@/schemas/navigator.schema";
import { themesGroupDescriptor, ThemesConfigSchema } from "@/schemas/themes.schema";
import { vercelGroupDescriptor, VercelConfigSchema } from "@/schemas/vercel.schema";
import type { SettingGroupDescriptor } from "@/schemas/common.schema";

export * from "@/schemas/common.schema";
export * from "@/schemas/admin.schema";
export * from "@/schemas/auth.schema";
export * from "@/schemas/footer.schema";
export * from "@/schemas/header.schema";
export * from "@/schemas/images.schema";
export * from "@/schemas/metadata.schema";
export * from "@/schemas/navigator.schema";
export * from "@/schemas/themes.schema";
export * from "@/schemas/vercel.schema";
export * from "@/schemas/pages.schema";

export const configSchemas = {
  admin: AdminConfigSchema,
  auth: AuthConfigSchema,
  footer: FooterConfigSchema,
  header: HeaderConfigSchema,
  images: ImagesConfigSchema,
  metadata: MetadataConfigSchema,
  navigator: NavigatorConfigSchema,
  themes: ThemesConfigSchema,
  vercel: VercelConfigSchema,
} as const;

export type SettingGroupId = keyof typeof configSchemas;

export const settingGroupDescriptors: Record<SettingGroupId, SettingGroupDescriptor> = {
  admin: adminGroupDescriptor,
  auth: authGroupDescriptor,
  footer: footerGroupDescriptor,
  header: headerGroupDescriptor,
  images: imagesGroupDescriptor,
  metadata: metadataGroupDescriptor,
  navigator: navigatorGroupDescriptor,
  themes: themesGroupDescriptor,
  vercel: vercelGroupDescriptor,
};

export function validateConfig<K extends SettingGroupId>(
  group: K,
  data: unknown
) {
  return configSchemas[group].parse(data);
}
