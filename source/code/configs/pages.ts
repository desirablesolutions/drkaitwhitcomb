// Aggregates content pages from code/content/pages/*.json
const modules = import.meta.glob<{ default: Record<string, any> }>(
  "../content/pages/*.json",
  { eager: true }
);

function basename(path: string) {
  const name = path.split("/").pop() || "";
  return name.replace(/\.json$/i, "");
}

function mergePages() {
  const out: Record<string, any> = {};
  for (const [path, mod] of Object.entries(modules)) {
    const data = (mod as any).default || {};
    if (data && (data.metadata || data.metaData || data.data)) {
      const key = basename(path);
      out[key] = {
        metadata: data.metadata ?? data.metaData ?? {},
        data: data.data ?? {},
      };
      continue;
    }
    for (const [k, v] of Object.entries(data)) {
      out[k] = v;
    }
  }
  return out;
}

const Tpages = mergePages();
export default Tpages;
