import type { LinkProps } from "@/types/common";

export type MasonryContainerProps = {
  columns?: number;
  rows?: number;
  gap?: number;
};

type BaseItem = {
  type: string;
  span?: number;
  order?: number;
};

export type ImageItem = BaseItem & {
  type: "image";
  src?: string;
  alt?: string;
};

export type HeaderItem = BaseItem & {
  type: "header";
  content: string;
};

export type TextItem = BaseItem & {
  type: "text";
  content: string;
};

export type DataItem = BaseItem & {
  type: "data";
  title?: string;
  content?: string;
};

export type CalloutItem = BaseItem & {
  type: "callout";
  title?: string;
  subTitle?: string;
  content?: string;
  link?: LinkProps;
  emailAddress?: string;
  phoneNumber?: string;
  faxNumber?: string;
  fees?: string;
};

export type ContactItem = BaseItem & {
  type: "contact";
  title?: string;
  emailAddress?: string;
  phoneNumber?: string;
  faxNumber?: string;
};

export type MasonryItem =
  | ImageItem
  | HeaderItem
  | TextItem
  | DataItem
  | CalloutItem
  | ContactItem;

export type MasonryGridProps = MasonryContainerProps & {
  name?: string;
  span?: number;
  order?: number;
  items?: MasonryItem[];
  grids?: MasonryGridProps[];
};

export type MasonryData = {
  container: MasonryContainerProps;
  items?: MasonryItem[];
  grids?: MasonryGridProps[];
};

export type MasonryItemTypes = MasonryItem;
