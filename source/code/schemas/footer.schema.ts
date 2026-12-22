import { z } from "zod";
import { LinkSchema, ImageRefSchema, type SettingGroupDescriptor } from "@/schemas/common.schema";

export const FooterConfigSchema = z.object({
  copyright: z.object({
    copyright: z.string().min(1),
  }),
  links: z.object({
    links: z.array(LinkSchema),
  }),
  tag: z.object({
    tag: z.object({
      image: ImageRefSchema,
    }),
  }),
  phoneNumber: z.object({
    phoneNumber: z.string().min(1),
  }),
  emailAddress: z.object({
    emailAddress: z.string().email(),
  }),
});

export type FooterConfig = z.infer<typeof FooterConfigSchema>;

export const footerGroupDescriptor: SettingGroupDescriptor<typeof FooterConfigSchema> = {
  id: "footer",
  label: "Footer",
  description: "Footer copyright, navigation links, phone, email, and agency tag.",
  confFile: "code/confs/footer.edn",
  schema: FooterConfigSchema,
  fields: [
    { key: "copyright.copyright", label: "Copyright", type: "string", required: true },
    { key: "phoneNumber.phoneNumber", label: "Phone Number", type: "string", required: true },
    { key: "emailAddress.emailAddress", label: "Email Address", type: "string", required: true },
    { key: "links.links", label: "Footer Links", type: "array" },
    { key: "tag.tag.image", label: "Agency Tag Image", type: "object" },
  ],
};
