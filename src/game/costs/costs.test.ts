import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { COSTS, COST_KINDS, publishedCosts, totalOf } from "./data";
import { costStrings } from "./strings";

describe("Our costs", () => {
  it("adds up a month, and gives no sum while a figure is missing", () => {
    expect(totalOf({ month: "2026-01", lines: { server: 1050, ads: 25 } })).toBe(1075);
    expect(totalOf({ month: "2026-01", lines: { server: 1050, ads: null } })).toBeNull();
    expect(totalOf({ month: "2026-01", lines: {} })).toBeNull();
  });
  it("publishes complete months only, the newest first", () => {
    const all = [{ month: "2026-01", lines: { server: 1 } }, { month: "2026-03", lines: { server: null } }, { month: "2026-02", lines: { server: 2 } }];
    expect(publishedCosts(all).map((m) => m.month)).toEqual(["2026-02", "2026-01"]);
  });
  it("keeps the figures as whole cents, one entry a month", () => {
    expect(new Set(COSTS.map((m) => m.month)).size).toBe(COSTS.length);
    for (const m of COSTS) {
      expect(m.month).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      for (const c of Object.values(m.lines)) expect(c === null || (Number.isInteger(c) && c >= 0)).toBe(true);
    }
  });
  it("speaks every language of the game", () => {
    for (const { code } of visibleLanguages) {
      if (code !== "en") expect(costStrings(code).title, code).not.toBe(costStrings("en").title);
      for (const k of COST_KINDS) expect(costStrings(code).kinds[k], `${code}.${k}`).toBeTruthy();
    }
  });
});
