import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { decorStrings } from "@/game/decor/strings";
import { DECOR_KINDS } from "@/game/home/sprites";
import { PLUS_PACK, PLUS_SKU } from "./api";
import { NAME_COLORS, nameColor } from "./colors";
import { plusStrings } from "./strings";

const sql = readFileSync("server/plus/plus.sql", "utf8");

describe("Resident+", () => {
  it("has the pack, product and colours of the server", () => {
    expect(sql).toContain(`'pack', ${PLUS_PACK}, 'sku', '${PLUS_SKU}'`);
    const colors = sql.match(/NOT IN \('none', ([^)]+)\)/)![1].replace(/'/g, "").split(", ");
    expect(colors.sort()).toEqual(Object.keys(NAME_COLORS).sort());
    expect(nameColor("rose")).toBe(NAME_COLORS.rose);
    expect(nameColor(null)).toBeUndefined();
    expect(nameColor("toString")).toBeUndefined();
  });
  it("can draw and name every decoration, in every language", () => {
    const items = [...sql.matchAll(/\(\d+, '([a-z]+)'\)/g)].map((m) => m[1]);
    expect(items.length).toBeGreaterThanOrEqual(3);
    for (const { code } of visibleLanguages) {
      const t = plusStrings(code);
      if (code !== "en") expect(t.intro).not.toBe(plusStrings("en").intro);
      for (const k of items) {
        expect(DECOR_KINDS as readonly string[]).toContain(k);
        expect(decorStrings(code).items[k]).toBeTruthy();
      }
    }
  });
});
