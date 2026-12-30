import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { validDisplayName } from "@/game/account/api";
import { decorStrings } from "@/game/decor/strings";
import { farmStrings } from "@/game/farm/strings";
import { DECOR_KINDS } from "@/game/home/sprites";
import { suggestName } from "./names";
import { firstDayRegistry } from "./strings";

const sql = readFileSync("server/firstday/firstday.sql", "utf8");

describe("the first minutes", () => {
  it("speak every language, with the numbers in the texts", () => {
    const all = visibleLanguages.map((l) => firstDayRegistry[l.code]);
    expect(all.every(Boolean)).toBe(true);
    for (const k of ["hello", "start", "plotTitle", "plantTitle", "growNext", "harvest", "sellTitle", "againTitle", "gift", "notify"] as const) expect(new Set(all.map((x) => x![k])).size).toBe(all.length);
    for (const x of all) {
      expect(x!.plotText("5 Reef St", "Greenhaven", 18)).toMatch(/5 Reef St.*Greenhaven.*18/s);
      expect(x!.buy(1900)).toContain("1,900");
      expect(x!.plantText("R", 5)).toContain("5");
      expect(x!.againText("R", 16)).toContain("16");
      expect(x!.sellText(70, "R")).toContain("70");
    }
  });
  it("suggest names the server takes", () => {
    for (let i = 0; i < 300; i++) expect(validDisplayName(suggestName())).toBe(true);
    expect(validDisplayName(suggestName(() => 0.9999))).toBe(true);
  });
  it("plant and give only things the game can name and draw", () => {
    expect(DECOR_KINDS as readonly string[]).toContain("fireflytree");
    for (const { code } of visibleLanguages) {
      expect(decorStrings(code).items.fireflytree).toBeTruthy();
      for (const c of ["rice", "rose", "mussel"]) {
        expect(sql).toContain(`'${c}'`);
        expect(farmStrings(code).crops[c]).toBeTruthy();
      }
    }
    expect(readFileSync("server/farm/validate.js", "utf8")).toContain("'firstday'");
  });
});
