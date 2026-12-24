import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { visibleLanguages } from "@/i18n/translations";
import { farmStrings } from "./strings";
import { fieldTint } from "./map";

/** Crops the server plants, read from the migration itself. */
const sql = readFileSync("server/farm/farm.sql", "utf8") + readFileSync("server/farm/growth.sql", "utf8") + readFileSync("server/winter/winter.sql", "utf8") + readFileSync("server/farm/seaweed.sql", "utf8");
const crops = [...sql.matchAll(/^ {2}\('([a-z]+)', '(?:flowers|fruit|vegetables|grain|plantation|sea)', \d+/gm)].map((m) => m[1]);

describe("crops", () => {
  it("rice is a crop, and every crop has a name and an icon in every language", () => {
    expect(crops).toContain("rice");
    expect(crops).toHaveLength(25);
    for (const { code } of visibleLanguages) {
      const t = farmStrings(code);
      for (const c of crops) {
        expect(t.crops[c], `${code} ${c}`).toBeTruthy();
        expect(t.icons[c], `${code} ${c}`).toBeTruthy();
      }
    }
  });
  it("a young paddy looks like water from afar, not like tilled soil", () => {
    expect(fieldTint("rice", "sprout", false)).not.toBe(fieldTint("wheat", "sprout", false));
    expect(fieldTint("rice", "ripe", false)).not.toBe(fieldTint("rice", "growing", false));
  });
});
