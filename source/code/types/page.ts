import type { MasonryData } from "./masonry";
import type { PageMetadata } from "@/schemas";

export type { PageMetadata, PageEntry } from "@/schemas";

export type ResolvedPage = {
  key: string;
  slug: string;
  title: string;
  description?: string;
  masonry?: MasonryData;
  metadata?: PageMetadata;
};
