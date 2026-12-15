/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare module "*.edn" {
  const value: Record<string, any>;
  export default value;
}
