import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import markdoc from "@astrojs/markdoc";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";
import { ednPlugin } from "./code/plugins/edn.ts";
import { pageelCms } from "./code/plugins/pageelCms.ts";

export default defineConfig({
  site: "https://drkaitwhitcomb.com",
  srcDir: "./code",
  output: "static",
  integrations: [
    react(),
    markdoc(),
    sitemap(),
    icon(),
    pageelCms({
      cmsUrl: process.env.PUBLIC_PAGEEL_CMS_URL || "https://cases.desirablesolutions.online",
      adminRoute: "/cms",
      autoConfig: true,
      contentDir: "code/content",
    }),
  ],
  prefetch: {
    prefetchAll: true,
  },
  vite: {
    publicDir: "public",
    plugins: [tailwindcss(), ednPlugin()],
  },
});
