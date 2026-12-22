import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld } from "@/game/world/generator";
import { designCottage, hasHouse } from "@/game/world/buildings";
import { KITCHEN_DESIGN } from "@/game/world/kitchenHouse";
import { PIER_DISTRICT, PIER_SLOTS, lanternPierTiles, lanternTiles } from "./pier";
import { lanternRegistry } from "./strings";

const world = generateWorld(DEFAULT_WORLD);

describe("Lantern Pier", () => {
  it("stands on water, a slot for every plot of its district", () => {
    expect(lanternPierTiles(world)).toHaveLength(6);
    const homes = world.plots.filter((p) => !p.water && world.districts[p.district]?.name === PIER_DISTRICT && hasHouse(p));
    expect(homes.length).toBeGreaterThan(0);
    expect(PIER_SLOTS).toBeGreaterThanOrEqual(homes.length);
  });

  it("lights the first lantern at the outer end", () => {
    const first = { plotId: 1, ribbon: null, hex: "#fff", since: 0, fresh: false };
    const tiles = [...lanternTiles(world, [first]).values()];
    expect(tiles.at(-1)!.last).toBe(true);
    expect(tiles.at(-1)!.lanterns.at(-1)).toBe(first);
    expect(tiles.flatMap((t) => t.lanterns).filter(Boolean)).toHaveLength(1);
  });
});

describe("Harbour Kitchen", () => {
  it("can be designed on any plot with a house", () => {
    for (const p of world.plots.filter(hasHouse).slice(0, 200)) {
      const k = designCottage(world, p, KITCHEN_DESIGN).cottage!.kitchen;
      expect([0, 1, 2, 3]).toContain(k);
    }
  });
});

describe("texts", () => {
  it("are there in all nine languages", () => {
    const en = Object.keys(lanternRegistry.en!).sort();
    expect(Object.keys(lanternRegistry)).toHaveLength(9);
    for (const t of Object.values(lanternRegistry)) expect(Object.keys(t!).sort()).toEqual(en);
  });
});
