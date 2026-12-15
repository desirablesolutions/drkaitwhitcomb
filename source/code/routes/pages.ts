import pagesRaw from "@/configs/pages";
import type { ResolvedPage } from "@/types";

type ReservedKeys = "$resource" | "$version";

const RESERVED_KEYS: ReservedKeys[] = ["$resource", "$version"];

export function normalizeSlug(value: any, key: string): string {
  let slug = (value?.metadata?.slug ?? value?.metaData?.slug ?? key) as unknown;
  if (Array.isArray(slug)) {
    slug = slug.join("/");
  }
  if (slug == null) slug = "";
  const s = String(slug).trim();
  if (s === "/" || s === "") return "/";
  return s.replace(/^\/+/g, "").replace(/\/+$/g, "");
}

export function getPageEntries(): Array<[string, any]> {
  return Object.entries(pagesRaw).filter(
    ([key]) => !RESERVED_KEYS.includes(key as ReservedKeys)
  );
}

export function getStaticPagePaths() {
  const entries = getPageEntries();
  return entries.map(([key, value]) => {
    const slug = normalizeSlug(value, key);
    return {
      params: {
        page: slug === "/" ? undefined : slug,
      },
      props: {
        pageKey: key,
      },
    };
  });
}

export function resolvePage(pageKey: string): ResolvedPage {
  const page = (pagesRaw as Record<string, any>)[pageKey] ?? {};
  const metadata = page?.metadata ?? page?.metaData ?? {};
  return {
    key: pageKey,
    slug: normalizeSlug(page, pageKey),
    title: metadata?.title ?? metadata?.pageTitle ?? pageKey,
    description: metadata?.description ?? undefined,
    masonry: page?.data?.masonry,
    metadata,
  };
}
