import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { guestFee, type NetworkInfo } from "@/game/travel/api";
import { crewStrings } from "@/game/crew/strings";
import { maxCrew, oneMore, rateWith, type CrewPlace, type CrewView } from "@/game/crew/api";
import { staffPlan } from "@/game/orders/workers";
import type { World } from "@/game/world/generator";
import { dutyOf, handleIn, netOf, sideOf, type Deal } from "./api";
import { peopleStrings } from "./strings";

const laws = { days: 3, feePct: 3.6, salesTaxPct: 2, dutyPct: 3 };
const plot = (ref: string) => ({ kind: "plot" as const, ref, title: ref, place: null });
const deal = (d: Partial<Deal>): Deal => ({ id: 1, mine: true, status: "open", at: "", expiresAt: "", with: { name: "", handle: null, style: null, hue: null }, give: null, giveTide: 0, want: null, wantTide: 0, makerDuty: 0, takerDuty: 0, cut: 0, ...d });

describe("offers between residents", () => {
  it("reads the same offer from both sides", () => {
    const d = deal({ giveTide: 1000, want: plot("7"), makerDuty: 30, cut: 56 });
    expect(sideOf(d)).toMatchObject({ get: { ref: "7" }, getTide: 0, giveTide: 1000, duty: 30, net: 0 });
    expect(sideOf({ ...d, mine: false })).toMatchObject({ get: null, getTide: 1000, give: { ref: "7" }, giveTide: 0, duty: 0, net: 944 });
  });
  it("counts duty and commission like the server", () => {
    expect(dutyOf("plot", 10, laws)).toBe(1);
    expect(dutyOf("planet", 1000, laws)).toBe(0);
    expect(netOf(1000, laws)).toBe(944);
  });
  it("finds the handle behind a name", () => {
    expect(handleIn("Nia Ocean @nia_1")).toBe("nia_1");
    expect(handleIn("NICS AI")).toBeNull();
  });
});

describe("guest fee", () => {
  const net = (visit?: NetworkInfo["visit"]) => ({ visit }) as NetworkInfo;
  it("is shown only when it is due", () => {
    expect(guestFee(net(), 1)).toBeNull();
    expect(guestFee(net({ fee: 5, free: 100, paid: [] }), 1)).toBe(5);
    expect(guestFee(net({ fee: 5, free: 100, paid: [1] }), 1)).toBe(0);
    expect(guestFee(net({ fee: 5, free: 4, paid: [] }), 1)).toBe(0);
  });
  it("follows the owner of the plot", () => {
    const v = { fee: 5, free: 10, paid: [], max: 20, own: { "1": 8, "2": 0, "3": 20 } };
    expect([1, 2, 3, 4].map((id) => guestFee(net(v), id))).toEqual([8, null, 0, 5]);
  });
  it("is free until an owner sets a fee", () => {
    const v = { fee: 0, free: 100, paid: [], max: 20, own: { "1": 8 } };
    expect([1, 2].map((id) => guestFee(net(v), id))).toEqual([8, null]);
  });
});

describe("crews", () => {
  const l = { base: 2, extraPct: 25, shiftHours: 4, hirePct: 25, hireHours: 6, farmBasePct: 60, worksBasePct: 50 };
  const p = { kind: "steelmill", jobs: 8, crew: 3, full: 80 } as CrewPlace;
  it("nobody, a full crew and a double crew", () => {
    expect([0, 8, 16, 40].map((w) => rateWith(p, l, w))).toEqual([0.5, 1, 1.25, 1.25]);
    expect(oneMore(p, l, 0)).toBeCloseTo(5);
    expect(maxCrew(p, { free: 4 } as CrewView)).toBe(7);
  });
  it("the free city crew stands at work also without a home, in the clothes of its trade", () => {
    const world = { plots: [{ anchor: { x: 1, y: 1 } }, { anchor: { x: 5, y: 5 } }] } as unknown as World;
    const { walkers, perPlot } = staffPlan(world, [{ homes: [], works: [[1, 2, "farm", 2, 1]] }]);
    expect(walkers.map((w) => w.kind)).toEqual(["farm", "farm"]);
    expect(perPlot.get(1)).toMatchObject({ workers: 2, jobs: 2, output: 1 });
    // a server older than 1.8.2
    expect(staffPlan(world, [{ homes: [[0, 1]], works: [[1, 2]] }]).perPlot.get(1)).toMatchObject({ workers: 1, output: 0.75 });
  });
});

it("every visible language has its own words", () => {
  for (const { code } of visibleLanguages) {
    if (code === "en") continue;
    expect(peopleStrings(code).offer, code).not.toBe(peopleStrings("en").offer);
    expect(crewStrings(code).people(2), code).not.toBe(crewStrings("en").people(2));
  }
});
