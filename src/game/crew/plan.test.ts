import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import type { CrewPlace, CrewView } from "./api";
import { canSendAll, FIRST_CHOICE, makePlan, planText } from "./plan";
import { sendAllRegistry } from "./sendAllStrings";

const NOW = Date.UTC(2027, 0, 1);
const h = (n: number) => new Date(NOW + n * 3_600_000).toISOString();
const laws = { base: 2, extraPct: 25, shiftHours: 4, hirePct: 25, hireHours: 6, farmBasePct: 70, worksBasePct: 50 };
const place = (plotId: number, p: Partial<CrewPlace> = {}): CrewPlace => ({
  plotId, address: `${plotId} Test St`, kind: "farm", jobs: 2, crew: null, workers: 0, rate: 0.7, freeAt: null, good: "rose", full: 40, ripe: false, hire: null, readyAt: h(10), worth: 32, ...p,
});
const view = (people: number, places: CrewPlace[]): CrewView => ({ people, free: people, balance: 0, laws, places, sites: [] });
const crews = (v: CrewView, c = {}) => Object.fromEntries(makePlan(v, { ...FIRST_CHOICE, ...c }, NOW).crew);

describe("all crews with one button", () => {
  const three = [place(1, { worth: 10 }), place(2, { worth: 100, kind: "timber", rate: 0.5, readyAt: null }), place(3, { worth: 20, readyAt: h(2) })];
  it("most Tide: the dearest work first, a double crew only where it pays more", () => {
    expect(crews(view(2, three))).toEqual({ 1: 0, 2: 2, 3: 0 });
    // the second crew of place 2 adds 25, the first crew of place 3 only 6
    expect(crews(view(5, three))).toEqual({ 1: 0, 2: 4, 3: 1 });
    expect(crews(view(5, three), { size: 1 })).toEqual({ 1: 1, 2: 2, 3: 2 });
  });
  it("harvest first: the field that ripens during this shift", () => {
    expect(crews(view(3, three), { goal: "harvest", size: 1 })).toEqual({ 1: 0, 2: 1, 3: 2 });
  });
  it("even: everybody gets the same share", () => {
    expect(crews(view(3, three), { goal: "even" })).toEqual({ 1: 1, 2: 1, 3: 1 });
    expect(crews(view(99, three), { goal: "even" })).toEqual({ 1: 4, 2: 4, 3: 4 });
  });
  it("keeps crews on their shift and crews of places that were not chosen", () => {
    const v = view(6, [place(1, { crew: 3, freeAt: h(1), worth: 1 }), place(2, { crew: 2, freeAt: h(-1), kind: "timber" }), place(3, { worth: 50 })]);
    const p = makePlan(v, { ...FIRST_CHOICE, skip: ["works"] }, NOW);
    expect(Object.fromEntries(p.crew)).toEqual({ 1: 3, 3: 1 });
    expect(p.free).toBe(0);
    expect(planText(v, p)).toBe("3:1");
    expect(p.moves).toBe(1);
  });
  it("never sends more people than there are, never more than a double crew", () => {
    for (let people = 0; people < 20; people++)
      for (const goal of ["tide", "harvest", "even"] as const) {
        const p = makePlan(view(people, three), { goal, skip: [], size: 2 }, NOW);
        expect(p.sent + p.free).toBe(people);
        expect(Math.max(...p.crew.values())).toBeLessThanOrEqual(4);
      }
  });
  it("the goods a day never fall below the shared pool", () => {
    for (let people = 1; people < 14; people++) {
      const fill = Math.min(1, people / 6);
      const v = view(people, three.map((p) => ({ ...p, rate: p.kind === "farm" ? 0.7 + 0.3 * fill : 0.5 + 0.5 * fill })));
      const p = makePlan(v, FIRST_CHOICE, NOW);
      expect(p.then).toBeGreaterThanOrEqual(p.now - 1e-9);
    }
  });
  it("waits for a server that knows plans", () => {
    expect(canSendAll(null)).toBe(false);
    expect(canSendAll(view(2, []))).toBe(false);
    expect(canSendAll(view(2, [place(1, { worth: undefined })]))).toBe(false);
    expect(canSendAll(view(2, three))).toBe(true);
  });
  it("speaks every language with its own words", () => {
    for (const k of ["title", "short", "tide", "harvest", "even", "done"] as const)
      expect(new Set(visibleLanguages.map((l) => sendAllRegistry[l.code]?.[k])).size, k).toBe(visibleLanguages.length);
  });
});
