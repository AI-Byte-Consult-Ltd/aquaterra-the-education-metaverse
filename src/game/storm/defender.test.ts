import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { DEFENDER_STEPS, defenderStep, defenderWords } from "./defenderWords";

describe("storm defenders", () => {
  it("gives a title at 1, 5 and 15 storms", () => {
    expect([0, 1, 4, 5, 14, 15, 99].map(defenderStep)).toEqual([0, 1, 1, 2, 2, 3, 3]);
  });
  it("speaks every language with the same places for values", () => {
    const en = defenderWords("en");
    const holes = (s: string) => s.split("{}").length - 1;
    for (const { code: l } of visibleLanguages) {
      const w = defenderWords(l);
      if (l !== "en") expect(w, l).not.toBe(en);
      expect(w.names).toHaveLength(DEFENDER_STEPS.length);
      for (const k of ["next", "top", "how", "dinner", "keep", "kept"] as const) expect(holes(w[k]), `${l} ${k}`).toBe(holes(en[k]));
    }
  });
});
