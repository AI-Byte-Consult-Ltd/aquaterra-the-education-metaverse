import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { decorStrings } from "@/game/decor/strings";
import { DECOR_KINDS } from "@/game/home/sprites";
import { packRegistry } from "./packs";
import { WINTER_SKU } from "./storeBilling";

const sql = readFileSync("server/packs/packs.sql", "utf8");

describe("packs with things", () => {
  it("have their own texts in every language", () => {
    const seen = visibleLanguages.map((l) => packRegistry[l.code]);
    expect(seen.every(Boolean)).toBe(true);
    for (const k of ["offerTitle", "home", "homeReady", "homeFree", "winterItems", "winterReady"] as const) expect(new Set(seen.map((x) => x![k])).size).toBe(visibleLanguages.length);
    for (const x of seen) {
      expect(x!.offerText(2500)).toContain("2,500");
      expect(x!.winterUntil("5 X")).toContain("5 X");
      expect(x!.winterUsed.store("starter_used")).toBeTruthy();
      expect(x!.winterUsed.store("network")).toBeNull();
    }
  });
  it("hold decor that the map can draw and every language can name", () => {
    const things = [...sql.matchAll(/\('(\w+)', \d+, \d+, 2, \d+, true\)/g)].map((m) => m[1]);
    expect(things).toEqual(["frostfir", "garlandarch"]);
    for (const k of things) {
      expect(DECOR_KINDS as readonly string[]).toContain(k);
      for (const { code } of visibleLanguages) expect(decorStrings(code).items[k], `${code} ${k}`).toBeTruthy();
    }
    expect(sql).toContain(`'${WINTER_SKU}'`);
  });
});
