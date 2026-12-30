import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { decorStrings } from "@/game/decor/strings";
import { DECOR_KINDS } from "@/game/home/sprites";
import { layoutThings } from "@/game/home/things";
import { pickOffer } from "@/game/shop/loginOffer";
import type { Deal } from "@/game/shop/useShop";
import { DEFAULT_WORLD, generateWorld } from "@/game/world/generator";
import { hasHouse } from "@/game/world/buildings";
import { fireworksOn, lastGoal, leftOf, numberOf, phaseOf, type Hundred } from "./state";
import { hundredRegistry } from "./strings";

const sql = readFileSync("server/founders/hundred.sql", "utf8");
const h = (x: Partial<Hundred> = {}): Hundred => ({
  now: 1000, startsAt: 900, endsAt: 2000, giftsUntil: 3000, pack: 3, sku: "tide_25000", tide: 25000, eurCents: 7999, seats: 100, sold: 1, open: true,
  goals: [{ goal: 10, gift: "fireworks", reached: false }, { goal: 25, gift: "lantern", reached: false }, { goal: 53, gift: "star", reached: false }],
  wall: [{ n: 1, name: "Una", handle: "una", plotId: null, mine: false, decorId: null }], ...x,
});

describe("100 Founders of 2027", () => {
  it("speaks every language with its own words", () => {
    for (const k of ["head", "text", "over", "busy", "buy", "thanks", "place", "see"] as const)
      expect(new Set(visibleLanguages.map((l) => hundredRegistry[l.code]?.[k])).size, k).toBe(visibleLanguages.length);
    for (const { code } of visibleLanguages) {
      const t = hundredRegistry[code]!;
      expect(t.left(47, 100)).toContain("47");
      expect(t.goal(53)).toContain("53");
      for (const [n, g] of [[10, "fireworks"], [25, "lantern"], [53, "star"]] as const) expect(t.news[g], code).toContain(String(n));
      for (const k of ["goldlight", "goldlantern", "dawnstar"]) expect(decorStrings(code).items[k], `${code} ${k}`).toBeTruthy();
    }
  });
  it("can draw every thing the server gives", () => {
    const things = [...sql.matchAll(/\('(\w+)', \d+, 0, \d, \d+, true, false\)/g)].map((m) => m[1]);
    expect(things).toEqual(["goldlight", "goldlantern", "dawnstar"]);
    for (const k of things) expect(DECOR_KINDS as readonly string[]).toContain(k);
  });
  it("opens and closes by the clock of the server", () => {
    expect([phaseOf(h({ now: 899 })), phaseOf(h()), phaseOf(h({ now: 2000 })), phaseOf(h({ sold: 100 }))]).toEqual(["soon", "on", "over", "over"]);
    expect(leftOf(h({ sold: 47 }))).toBe(53);
    const ten = h({ goals: [{ goal: 10, gift: "fireworks", reached: true }, { goal: 25, gift: "lantern", reached: false }] });
    expect([fireworksOn(h()), fireworksOn(ten), fireworksOn({ ...ten, now: 3000 })]).toEqual([false, true, false]);
    expect([lastGoal(h()), lastGoal(ten)?.goal]).toEqual([null, 10]);
    expect([numberOf(h(), "una"), numberOf(h(), "vic"), numberOf(null, "una"), numberOf(h(), null)]).toEqual([1, 0, 0, 0]);
  });
  it("comes before every other offer, only while it is for sale", () => {
    const deal = (id: string, kind: Deal["kind"], price: string | null = "€1"): Deal => ({ id, kind, pictures: [], tide: 1, price, sku: "", pack: 1 });
    const rest = [deal("starter", "starter"), deal("winter", "winter")];
    expect([0, 1, 2].map((i) => pickOffer([deal("hundred", "hundred"), ...rest], i)?.id)).toEqual(["hundred", "hundred", "hundred"]);
    expect(pickOffer([deal("hundred", "hundred", null), ...rest], 0)?.id).toBe("starter");
  });
  it("stands on every plot with its number, mine and the others', once", () => {
    const world = generateWorld(DEFAULT_WORLD);
    const [a, b] = world.plots.filter((p) => !p.water && hasHouse(p) && p.tiles.length >= 3);
    const things = layoutThings(world, {
      myPlots: [a.id], built: new Map(), piers: new Map(), vehicles: [], boats: [], trips: [], runs: [], now: 0,
      decor: [{ id: 7, item: "goldlight", design: null, name: null, color: null, plotId: a.id, bonusPct: 0, tier: 4 }],
      gallery: [{ plotId: b.id, address: "", district: "", owner: "", bonus: 0, pieces: [{ item: "goldlight", color: null }, { item: "bench", color: null }] }],
      lights: [{ n: 3, name: "Me", plotId: a.id, decorId: 7 }, { n: 4, name: "Vic", plotId: b.id, decorId: null }, { n: 5, name: "Wes", plotId: null, decorId: null }],
    } as unknown as Parameters<typeof layoutThings>[1]).filter((t) => t.group === "decor");
    expect(things.map((t) => [t.kind, t.n, t.name, t.mine]).sort()).toEqual([["bench", undefined, null, false], ["goldlight", 3, "#3 · Me", true], ["goldlight", 4, "#4 · Vic", false]].sort());
  });
});
