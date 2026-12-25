import { describe, expect, it } from "vitest";
import { PROGRESS_LANGS, progressStrings } from "./progressStrings";
import { toBuilt } from "@/game/build/api";

describe("homes, tools and workers", () => {
  it("speaks every language of the game with all grades and placeholders filled", () => {
    expect(PROGRESS_LANGS.sort()).toEqual(["ar", "bg", "de", "en", "es", "fr", "id", "it", "ja", "ko", "pt", "th", "tr", "vi", "zh"]);
    for (const l of PROGRESS_LANGS) {
      const t = progressStrings(l as never);
      expect(t.grades).toHaveLength(6);
      const all = [t.pay(1234), t.study(15, 4), t.ready("12:00"), t.needEra("X-Age"), t.newEra("X-Age", 1234)];
      expect(all.join()).not.toMatch(/[{}]/);
      expect(all[0]).toContain("1,234");
      expect(all[4]).toContain("X-Age");
    }
  });
  it("reads the building level, also from a server that does not send it", () => {
    const m = toBuilt([[1, "cottage", 0, 400002, 5, 3], [2, "tower", 3, 7, 5]]);
    expect(m.get(1)!.grade).toBe(3);
    expect(m.get(2)!.grade).toBeUndefined();
  });
});
