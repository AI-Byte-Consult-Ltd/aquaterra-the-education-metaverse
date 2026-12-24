import { afterEach, describe, expect, it, vi } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { homeStands } from "./card";
import { supportStrings } from "./strings";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** The module as a browser at this address would load it. */
const at = async (search: string, referrer = "") => {
  const store = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
  };
  vi.stubGlobal("window", { location: { search }, matchMedia: () => ({ matches: false }) });
  vi.stubGlobal("document", { referrer });
  vi.stubGlobal("sessionStorage", store());
  vi.stubGlobal("localStorage", store());
  vi.resetModules();
  return import("./card");
};

describe("Support the world", () => {
  it("is offered in the browser and in no store app", async () => {
    expect((await at("")).canSupport).toBe(true);
    expect((await at("?src=play")).canSupport).toBe(false);
    expect((await at("", "android-app://com.aibyteconsult.aquaterra")).canSupport).toBe(false);
    expect((await at("?src=msstore")).canSupport).toBe(false);
  });
  it("remembers the card for each resident", async () => {
    const { markSupportCardSeen, supportCardSeen } = await at("");
    expect(supportCardSeen("a@example.com")).toBe(false);
    markSupportCardSeen("a@example.com");
    expect(supportCardSeen("a@example.com")).toBe(true);
    expect(supportCardSeen("b@example.com")).toBe(false);
  });
  it("waits until a home stands", () => {
    const now = Date.parse("2026-12-24T12:00:00Z");
    expect(homeStands([], now)).toBe(false);
    expect(homeStands([{ readyAt: "2026-12-24T13:00:00Z" }], now)).toBe(false);
    expect(homeStands([{ readyAt: "2026-12-24T11:00:00Z" }], now)).toBe(true);
  });
  it("speaks every language of the game", () => {
    const en = supportStrings("en");
    for (const { code } of visibleLanguages) {
      const t = supportStrings(code);
      for (const k of Object.keys(en) as (keyof typeof en)[]) {
        expect(t[k], `${code}.${k}`).toBeTruthy();
        if (code !== "en") expect(t[k], `${code}.${k}`).not.toBe(en[k]);
      }
      expect(t.text).toContain("300");
    }
  });
});
