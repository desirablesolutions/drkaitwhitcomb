import { adminGroupDescriptor, AdminConfigSchema } from "./admin.schema";
import { footerGroupDescriptor, FooterConfigSchema } from "./footer.schema";
import { headerGroupDescriptor, HeaderConfigSchema } from "./header.schema";
import { imagesGroupDescriptor, ImagesConfigSchema } from "./images.schema";
import { metadataGroupDescriptor, MetadataConfigSchema } from "./metadata.schema";
import { navigatorGroupDescriptor, NavigatorConfigSchema } from "./navigator.schema";
import { themesGroupDescriptor, ThemesConfigSchema } from "./themes.schema";
import { vercelGroupDescriptor, VercelConfigSchema } from "./vercel.schema";
import type { SettingGroupDescriptor } from "./common.schema";

export * from "./common.schema";
export * from "./admin.schema";
export * from "./footer.schema";
export * from "./header.schema";
export * from "./images.schema";
export * from "./metadata.schema";
export * from "./navigator.schema";
export * from "./themes.schema";
export * from "./vercel.schema";
export * from "./pages.schema";

export const configSchemas = {
  admin: AdminConfigSchema,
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
