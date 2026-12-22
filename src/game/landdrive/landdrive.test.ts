import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { decorStrings } from "@/game/decor/strings";
import { garageStrings } from "@/game/garage/strings";
import { DECOR_KINDS, VEHICLE_KINDS } from "@/game/home/sprites";
import { landDriveShown, nextStep, type LandStep } from "./api";
import { landDriveRegistry } from "./strings";

const sql = readFileSync("server/landdrive/landdrive.sql", "utf8");

describe("New Year Land", () => {
  it("has its own texts in every language, with names for the prize items", () => {
    const seen = visibleLanguages.map((l) => landDriveRegistry[l.code]?.intro);
    expect(seen.every(Boolean)).toBe(true);
    expect(new Set(seen).size).toBe(visibleLanguages.length);
    for (const { code } of visibleLanguages) {
      for (const k of ["snowman", "icerink", "newyeartree"]) {
        expect(decorStrings(code).items[k], `${code} ${k}`).toBeTruthy();
        expect(decorStrings(code).emoji[k]).toBeTruthy();
      }
      expect(garageStrings(code).vehicle.sleigh).toBeTruthy();
      expect(garageStrings(code).emoji.sleigh).toBe("🛷");
      expect(landDriveRegistry[code]!.rules("500")[0]).toContain("500");
    }
  });
  it("draws every prize item on the map", () => {
    for (const k of ["snowman", "icerink", "newyeartree"]) expect(DECOR_KINDS as readonly string[]).toContain(k);
    expect(VEHICLE_KINDS as readonly string[]).toContain("sleigh");
  });
  it("shows the same bonus as the server", () => {
    const page = readFileSync("src/pages/NewYearLand.tsx", "utf8");
    for (const m of sql.matchAll(/\('(snowman|icerink|newyeartree)', \d+, (\d+),/g)) expect(page).toContain(`${m[1]}: ${m[2]}`);
  });
  it("finds the next step and leaves the menu two weeks after the end", () => {
    const steps = [2, 5, 10, 20].map((need) => ({ need }) as LandStep);
    expect(nextStep(steps, 0)?.need).toBe(2);
    expect(nextStep(steps, 5)?.need).toBe(10);
    expect(nextStep(steps, 20)).toBeNull();
    expect(landDriveShown(Date.UTC(2027, 0, 19))).toBe(true);
    expect(landDriveShown(Date.UTC(2027, 0, 20))).toBe(false);
  });
});
