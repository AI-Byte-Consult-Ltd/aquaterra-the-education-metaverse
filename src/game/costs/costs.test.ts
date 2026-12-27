import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { COSTS, COST_KINDS, PLANNED_KINDS, sortedCosts, totalOf } from "./data";
import { AMOUNTS, parseEur } from "./api";
import { costStrings } from "./strings";

describe("Our costs", () => {
  it("adds up a month and shows the newest first", () => {
    const all = [{ month: "2026-01", lines: { server1: 1050, ads: 25 } }, { month: "2026-02", lines: { ai: 2 } }];
    expect(totalOf(all[0])).toBe(1075);
    expect(sortedCosts(all).map((m) => m.month)).toEqual(["2026-02", "2026-01"]);
  });
  it("keeps the figures as whole cents, one entry a month", () => {
    expect(new Set(COSTS.map((m) => m.month)).size).toBe(COSTS.length);
    for (const m of COSTS) {
      expect(m.month).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      for (const c of Object.values(m.lines)) expect(Number.isInteger(c) && c >= 0).toBe(true);
    }
  });
  it("speaks every language of the game", () => {
    for (const { code } of visibleLanguages) {
      if (code !== "en") expect(costStrings(code).title, code).not.toBe(costStrings("en").title);
      expect(costStrings(code).teamNote, code).toContain("{sum}");
      for (const k of PLANNED_KINDS) expect(costStrings(code).plannedKinds[k], `${code}.${k}`).toBeTruthy();
      const pay = costStrings(code).pay;
      expect(pay.supportLine, code).toContain("{line}");
      for (const s of [pay.payOnce, pay.payMonthly]) expect(s, code).toContain("{sum}");
      if (code !== "en") expect(pay.untilStopped, code).not.toBe(costStrings("en").pay.untilStopped);
      for (const k of COST_KINDS) expect(costStrings(code).kinds[k], `${code}.${k}`).toBeTruthy();
    }
  });
  it("takes whole euros from 1 to 500", () => {
    for (const bad of ["", "0", "501", "2.5", "1,5", "-3", "1e2", "abc"]) expect(parseEur(bad), bad).toBeNull();
    expect([" 7 ", "1", "500", ...AMOUNTS.map(String)].map(parseEur)).toEqual([7, 1, 500, ...AMOUNTS]);
  });
});
