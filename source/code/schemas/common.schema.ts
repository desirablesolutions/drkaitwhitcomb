import { z } from "zod";

export const LinkSchema = z.object({
  name: z.string().optional(),
  label: z.string().optional(),
  url: z.string().min(1),
});

export const ImageRefSchema = z.object({
  alt: z.string().optional(),
  src: z.string().min(1),
  url: z.string().optional(),
});

export type SchemaFieldType =
  | "string"
  | "boolean"
  | "number"
  | "url"
  | "color"
  | "array"
  | "object";

export interface SchemaFieldDescriptor {
  key: string;
  label: string;
  type: SchemaFieldType;
  description?: string;
  required?: boolean;
  fields?: SchemaFieldDescriptor[];
}

export interface SettingGroupDescriptor<T extends z.ZodTypeAny = z.ZodTypeAny> {
  id: string;
  label: string;
  description: string;
  confFile: string;
  schema: T;
  fields: SchemaFieldDescriptor[];
}
