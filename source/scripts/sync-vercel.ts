import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEdn, stringifyEdn } from "../code/utils/edn";
import { validateConfig } from "../code/schemas";

const repoRoot = resolve(import.meta.dir, "../..");
const vercelEdnPath = resolve(repoRoot, "source/code/confs/vercel.edn");
const adminEdnPath = resolve(repoRoot, "source/code/confs/admin.edn");

const vercelConf = validateConfig("vercel", parseEdn(readFileSync(vercelEdnPath, "utf-8")));
const adminConf = validateConfig("admin", parseEdn(readFileSync(adminEdnPath, "utf-8")));

const siteVercelJson = {
  $schema: "https://openapi.vercel.sh/vercel.json",
  framework: vercelConf.site.framework,
  installCommand: vercelConf.site.installCommand,
  buildCommand: vercelConf.site.buildCommand,
  outputDirectory: vercelConf.site.outputDirectory ?? "dist",
};

const adminVercelJson = {
  $schema: "https://openapi.vercel.sh/vercel.json",
  framework: vercelConf.admin.framework,
  installCommand: vercelConf.admin.installCommand,
  buildCommand: vercelConf.admin.buildCommand,
};

writeFileSync(
  resolve(repoRoot, vercelConf.site.rootDirectory, "vercel.json"),
  JSON.stringify(siteVercelJson, null, 2) + "\n",
  "utf-8"
);

writeFileSync(
  resolve(repoRoot, vercelConf.admin.rootDirectory, "vercel.json"),
  JSON.stringify(adminVercelJson, null, 2) + "\n",
  "utf-8"
);

if (adminConf.cmsUrl !== vercelConf.admin.url) {
  const updatedAdmin = { ...adminConf, cmsUrl: vercelConf.admin.url };
  writeFileSync(
    adminEdnPath,
    `;; Admin CMS (Pageel CMS) configuration\n${stringifyEdn(updatedAdmin)}\n`,
    "utf-8"
  );
}

console.log(
  `Synced vercel.edn -> ${vercelConf.site.rootDirectory}/vercel.json, ${vercelConf.admin.rootDirectory}/vercel.json, and confs/admin.edn (${vercelConf.admin.url})`
);
