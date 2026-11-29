import { describe, expect, it } from "vitest";
import { rushFee, type BuildRules } from "./api";

const rules = {
  params: { cottage_cost: 400, tower_cost_0: 1500, tower_cost_1: 3000, tower_cost_2: 8000, tower_cost_3: 20000, hours_cottage: 1, hours_0: 2, hours_1: 6, hours_2: 12, hours_3: 24, rush_pct: 10, rush_min: 5 },
} as unknown as BuildRules;
const now = 1_800_000_000_000;

describe("finish-now fee (same rule as aquaterra_build_rush_fee)", () => {
  it("is 10% of the level cost with the whole time left", () => {
    expect(rushFee({ kind: "tower", level: 3, readyAt: now / 1000 + 24 * 3600 }, rules, now)).toBe(2000);
    expect(rushFee({ kind: "cottage", level: 0, readyAt: now / 1000 + 3600 }, rules, now)).toBe(40);
  });
  it("falls with the time left, never below the smallest fee", () => {
    expect(rushFee({ kind: "tower", level: 2, readyAt: now / 1000 + 6 * 3600 }, rules, now)).toBe(400);
    expect(rushFee({ kind: "cottage", level: 0, readyAt: now / 1000 + 60 }, rules, now)).toBe(5);
  });
  it("is 0 when the building is ready or nothing is built", () => {
    expect(rushFee({ kind: "tower", level: 1, readyAt: now / 1000 - 1 }, rules, now)).toBe(0);
    expect(rushFee({ kind: "empty", level: 0, readyAt: now / 1000 + 99 }, rules, now)).toBe(0);
  });
});
