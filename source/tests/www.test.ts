import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEdn, stringifyEdn } from "../code/utils/edn";
import { validateConfig, type SettingGroupId } from "../code/schemas";

const confsDir = resolve(import.meta.dir, "../code/confs");

describe("EDN parser & serializer", () => {
  test("parses maps, vectors, keywords, booleans, numbers, and comments", () => {
    const input = `
      ;; comment
      {:enabled true
       :count 42
       :items ["a" "b"]
       :nested {:label "Home"}}
    `;
    const parsed = parseEdn<Record<string, any>>(input);
    expect(parsed.enabled).toBe(true);
    expect(parsed.count).toBe(42);
    expect(parsed.items).toEqual(["a", "b"]);
    expect(parsed.nested).toEqual({ label: "Home" });
  });

  test("round-trips object through stringifyEdn and parseEdn", () => {
    const original = {
      route: "/admin",
      enabled: true,
      links: [{ name: "Home", url: "/" }],
    };
    const roundTripped = parseEdn(stringifyEdn(original));
    expect(roundTripped).toEqual(original);
  });
});

describe("Setting groups (confs/*.edn) schema validation", () => {
  const groups: SettingGroupId[] = [
    "admin",
    "footer",
    "header",
    "images",
    "metadata",
    "navigator",
    "themes",
    "vercel",
  ];

  for (const group of groups) {
    test(`confs/${group}.edn matches ${group} schema`, () => {
      const raw = readFileSync(resolve(confsDir, `${group}.edn`), "utf-8");
      const parsed = parseEdn(raw);
      expect(() => validateConfig(group, parsed)).not.toThrow();
    });
  }
});
