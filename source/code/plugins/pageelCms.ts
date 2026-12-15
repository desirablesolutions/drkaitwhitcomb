import type { AstroIntegration } from "astro";
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

export interface PageelCmsOptions {
  cmsUrl?: string;
  adminRoute?: string;
  autoConfig?: boolean;
  contentDir?: string;
}

interface DetectedCollection {
  name: string;
  path: string;
}

function detectCollections(rootDir: string, contentDir: string): DetectedCollection[] {
  const fullPath = resolve(rootDir, contentDir);
  if (!existsSync(fullPath)) return [];

  const collections: DetectedCollection[] = [];
  try {
    for (const entry of readdirSync(fullPath)) {
      const entryPath = join(fullPath, entry);
      if (statSync(entryPath).isDirectory() && !entry.startsWith(".") && !entry.startsWith("_")) {
        collections.push({
          name: entry,
          path: `${contentDir}/${entry}`,
        });
      }
    }
  } catch {
    // Ignore unreadable directories
  }
  return collections;
}

function syncPageelConfig(rootDir: string, collections: DetectedCollection[]): void {
  const configPath = join(rootDir, ".pageelrc.json");
  let config: Record<string, any> = { version: 2, collections: [], settings: {} };

  if (existsSync(configPath)) {
    try {
      config = JSON.parse(readFileSync(configPath, "utf-8"));
    } catch {
      // Invalid JSON — overwrite
    }
  }

  const existingNames = new Set((config.collections || []).map((c: any) => c.name));
  for (const coll of collections) {
    if (!existingNames.has(coll.name)) {
      config.collections = config.collections || [];
      config.collections.push({
        name: coll.name,
        postsPath: coll.path,
        imagesPath: `public/images/${coll.name}`,
        imageFileTypes: ".jpg,.jpeg,.png,.webp,.gif,.avif,.svg",
      });
    }
  }

  config.version = 2;
  writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n", "utf-8");
}

export function pageelCms(options: PageelCmsOptions = {}): AstroIntegration {
  const {
    cmsUrl = "https://cms.pageel.app",
    adminRoute = "/cms",
    autoConfig = true,
    contentDir = "code/content",
  } = options;

  return {
    name: "@pageel/cms",
    hooks: {
      "astro:config:setup": ({ config, logger }) => {
        logger.info(`Admin route: ${adminRoute} → ${cmsUrl}`);

        if (autoConfig) {
          const rootDir = config.root?.pathname || process.cwd();
          const collections = detectCollections(rootDir, contentDir);
          if (collections.length > 0) {
            syncPageelConfig(rootDir, collections);
            logger.info(
              `Detected ${collections.length} collection(s): ${collections.map((c) => c.name).join(", ")}`
            );
          }
        }
      },
    },
  };
}
