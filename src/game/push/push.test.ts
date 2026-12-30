import { beforeEach, describe, expect, it, vi } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { bannerWords } from "./bannerWords";
import { bannerDue, CARD_DISMISSED, markBanner } from "./quiet";

describe("the notification banner", () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) });
  });
  it("speaks every language", () => {
    const all = visibleLanguages.map((l) => bannerWords[l.code]);
    expect(all.every((x) => x?.title && x.text.includes("Tide"))).toBe(true);
    expect(new Set(all.map((x) => x!.title)).size).toBe(all.length);
  });
  it("is quiet for three days after an answer, and the small card stays away", () => {
    const now = 1_798_000_000_000;
    expect(bannerDue(now)).toBe(true);
    markBanner(now);
    expect(bannerDue(now + 2.9 * 86_400_000)).toBe(false);
    expect(bannerDue(now + 3.1 * 86_400_000)).toBe(true);
    expect(localStorage.getItem(CARD_DISMISSED)).toBe("1");
  });
});
