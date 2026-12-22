import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { WINTER_END, inWinter } from "./season";
import { winterRegistry } from "./strings";
import { snowed } from "./draw";

describe("winter holidays", () => {
  it("end by themselves after 5 January, at the same moment as on the server", () => {
    expect(inWinter(Date.UTC(2026, 11, 25))).toBe(true);
    expect(inWinter(Date.UTC(2027, 0, 5, 23, 59))).toBe(true);
    expect(inWinter(Date.UTC(2027, 0, 6))).toBe(false);
    const end = readFileSync("server/winter/winter.sql", "utf8").match(/VALUES \('[^']+', '([\d-]+) ([\d:]+)\+00', 50\)/)!;
    expect(Date.parse(`${end[1]}T${end[2]}Z`)).toBe(WINTER_END);
  });
  it("has its own texts in every language", () => {
    const seen = visibleLanguages.map((l) => winterRegistry[l.code]?.greeting);
    expect(seen.every(Boolean)).toBe(true);
    expect(new Set(seen).size).toBe(visibleLanguages.length);
  });
  it("snow only makes colours lighter", () => {
    expect(snowed([10, 20, 30], 0)).toEqual([10, 20, 30]);
    expect(snowed([10, 20, 30], 1)).toEqual([240, 246, 255]);
  });
});
