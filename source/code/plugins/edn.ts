import type { Plugin } from "vite";
import { parseEdn } from "../utils/edn.ts";

/**
 * Vite plugin that transforms `.edn` files into ES modules exporting parsed JSON data.
 */
export function ednPlugin(): Plugin {
  return {
    name: "vite-plugin-edn",
    transform(code, id) {
      if (!id.endsWith(".edn")) return null;
      const parsed = parseEdn(code);
      return {
        code: `export default ${JSON.stringify(parsed, null, 2)};`,
        map: null,
      };
    },
  };
}
