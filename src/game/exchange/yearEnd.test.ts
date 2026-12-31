import { describe, expect, it } from "vitest";
import { languages } from "@/i18n/translations";
import { timeLeft } from "./TidePromo";
import { yearEndGreeting } from "./yearEnd";

describe("the last day of a Tide bonus", () => {
  it("greets on 31 December and 1 January only, in every language", () => {
    for (const { code } of languages) {
      expect(yearEndGreeting(code, new Date(2026, 11, 31, 20))).toBeTruthy();
      expect(yearEndGreeting(code, new Date(2027, 0, 1, 1))).toBeTruthy();
      expect(yearEndGreeting(code, new Date(2027, 0, 2, 1))).toBeNull();
      expect(yearEndGreeting(code, new Date(2026, 11, 30, 23))).toBeNull();
    }
  });
  it("counts down in hours and minutes", () => {
    expect(timeLeft(4 * 3600_000 + 5 * 60_000)).toBe("4h 05m");
  });
});
