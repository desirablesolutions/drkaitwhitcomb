import admin from "@/confs/admin.edn";
import footer from "@/confs/footer.edn";
import header from "@/confs/header.edn";
import images from "@/confs/images.edn";
import metadata from "@/confs/metadata.edn";
import navigator from "@/confs/navigator.edn";
import themes from "@/confs/themes.edn";
import pages from "@/configs/pages";
import { validateConfig } from "@/schemas";

type AnyObject = Record<string, any>;

function getByPath(obj: AnyObject, path: string): any {
  return path.split(".").reduce((acc: any, key) => (acc == null ? acc : acc[key]), obj);
}

function resolveMacros<T>(value: T, ctx: AnyObject): T {
  if (typeof value === "string" && value.startsWith("@")) {
    const expr = value.slice(1);
    const [root, ...rest] = expr.split(".");
    const path = rest.join(".");
    if (root && ctx[root]) {
      const resolved = path ? getByPath(ctx[root], path) : ctx[root];
      return resolved as unknown as T;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((v) => resolveMacros(v as any, ctx)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: AnyObject = {};
    for (const [k, v] of Object.entries(value as AnyObject)) {
      out[k] = resolveMacros(v, ctx);
    }
    return out as T;
  }
  return value;
}

export function useConfiguration() {
  const ctx = {
    admin: validateConfig("admin", structuredClone(admin)),
    footer: validateConfig("footer", structuredClone(footer)),
    header: validateConfig("header", structuredClone(header)),
    images: validateConfig("images", structuredClone(images)),
    metadata: validateConfig("metadata", structuredClone(metadata)),
    navigator: validateConfig("navigator", structuredClone(navigator)),
    themes: validateConfig("themes", structuredClone(themes)),
    pages: structuredClone(pages),
  };

  return {
    admin: resolveMacros(ctx.admin, ctx),
    footer: resolveMacros(ctx.footer, ctx),
    header: resolveMacros(ctx.header, ctx),
    images: resolveMacros(ctx.images, ctx),
    metadata: resolveMacros(ctx.metadata, ctx),
    navigator: resolveMacros(ctx.navigator, ctx),
    themes: resolveMacros(ctx.themes, ctx),
    pages: resolveMacros(ctx.pages, ctx),
  };
}
