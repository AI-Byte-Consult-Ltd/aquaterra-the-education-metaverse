import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { harvestNews, harvestWords } from "./harvestNews";

describe("the harvest in the news", () => {
  const now = new Date(2026, 11, 30, 20, 0).getTime();
  const at = (hours: number) => now / 1000 + hours * 3600;
  it("tells about the nearest one", () => {
    expect(harvestNews([], now)).toBeNull();
    expect(harvestNews([at(16), at(-1)], now)).toEqual({ kind: "ripe" });
    expect(harvestNews([at(16), at(1 / 12)], now)).toEqual({ kind: "soon", minutes: 5 });
    expect(harvestNews([at(3)], now)?.kind).toBe("today");
    expect(harvestNews([at(16)], now)?.kind).toBe("tomorrow");
    expect(harvestNews([at(40)], now)).toBeNull();
  });
  it("speaks every language", () => {
    for (const { code } of visibleLanguages) {
      const w = harvestWords[code]!;
      expect(w.soon(7)).toContain("7");
      expect(w.today("14:20")).toContain("14:20");
      expect(new Set([w.ripe, w.today("1"), w.tomorrow("1")]).size).toBe(3);
    }
  });
});
