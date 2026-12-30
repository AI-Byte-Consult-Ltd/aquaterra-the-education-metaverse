import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { languages } from "@/i18n/translations";
import { playGamesStatus } from "@/native/playgames";
import { ACHIEVEMENTS, toReport } from "./achievements";
import { achievementsLabel } from "./strings";

const list = [
  { key: "one", of: "plant", steps: 1, points: 5, id: "A" },
  { key: "ten", of: "trips", steps: 10, points: 5, id: "B" },
  { key: "later", of: "trips", steps: 1, points: 5, id: "" },
];

describe("achievements in Google Play Games", () => {
  it("are off on the website", async () => expect(await playGamesStatus()).toBeNull());
  it("report only what was done, and never more steps than needed", () => {
    expect(toReport({}, list)).toEqual([]);
    expect(toReport({ plant: 0, trips: "x" }, list)).toEqual([]);
    expect(toReport({ plant: 3, trips: 4 }, list)).toEqual([{ id: "A", steps: 0 }, { id: "B", steps: 4 }]);
    expect(toReport({ trips: 99 }, list)).toEqual([{ id: "B", steps: 10 }]);
  });
  it("fit the rules of Google", () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(ACHIEVEMENTS.map((a) => a.key)).size).toBe(ACHIEVEMENTS.length);
    expect(ACHIEVEMENTS.reduce((s, a) => s + a.points, 0)).toBeLessThanOrEqual(1000);
    for (const a of ACHIEVEMENTS) expect(a.points % 5 === 0 && a.points >= 5 && a.points <= 200 && a.steps <= 10000).toBe(true);
    const ids = ACHIEVEMENTS.map((a) => a.id).filter(Boolean);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("have a label in every language", () => {
    for (const { code } of languages) expect(achievementsLabel[code]).toContain("Google Play Games");
  });
  it("give no Tide and write nothing", () => {
    const sql = readFileSync("server/playgames/playgames.sql", "utf8");
    expect(sql).not.toMatch(/\b(INSERT|UPDATE|DELETE)\b|aquaterra_(pay|transfer)\b/);
  });
});
