import { beforeEach, describe, expect, it, vi } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { rateWords } from "./rateWords";
import { announceMoment, countMoment, momentUsed, momentWaiting, rateDue, rateLater, rateOpened, startPlaying } from "./when";

const DAY = 86_400_000;
const now = 1_798_000_000_000;

describe("the rating banner", () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) });
  });
  it("speaks every language and asks no question", () => {
    const all = visibleLanguages.map((l) => rateWords[l.code]);
    expect(all.every((x) => x?.title.includes("AquaTerra") && x.open.includes("Google Play") && x.text)).toBe(true);
    expect(all.some((x) => /[?？؟]/.test(x!.title + x!.text))).toBe(false);
    expect(new Set(all.map((x) => x!.title)).size).toBe(all.length);
  });
  it("waits for a day of play and two good moments", () => {
    startPlaying(now);
    countMoment(now);
    expect(rateDue(now + 2 * DAY)).toBe(false);
    countMoment(now);
    expect(rateDue(now + DAY / 2)).toBe(false);
    expect(rateDue(now + 2 * DAY)).toBe(true);
  });
  it("is quiet for a month after 'Not now' and stops after three", () => {
    startPlaying(now);
    countMoment(now);
    countMoment(now);
    let at = now + 2 * DAY;
    for (let i = 0; i < 3; i++) {
      expect(rateDue(at)).toBe(true);
      rateLater(at);
      expect(rateDue(at + 29 * DAY)).toBe(false);
      at += 31 * DAY;
    }
    expect(rateDue(at + 365 * DAY)).toBe(false);
  });
  it("keeps a good moment from any page until the map uses it", () => {
    vi.stubGlobal("window", { dispatchEvent: vi.fn() });
    expect(momentWaiting()).toBe(false);
    announceMoment();
    expect(momentWaiting()).toBe(true);
    momentUsed();
    expect(momentWaiting()).toBe(false);
  });
  it("never comes back once Google Play was opened", () => {
    startPlaying(now);
    countMoment(now);
    countMoment(now);
    rateOpened();
    expect(rateDue(now + 400 * DAY)).toBe(false);
  });
});
