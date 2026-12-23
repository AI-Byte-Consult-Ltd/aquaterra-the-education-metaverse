import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld } from "@/game/world/generator";
import { designCottage, hasHouse } from "@/game/world/buildings";
import { KITCHEN_DESIGN } from "@/game/world/kitchenHouse";
import { PIER_DISTRICT, PIER_SLOTS, hung, lanternPierTiles, lanternTiles, pierDistrict } from "./pier";
import { PIER_SITES } from "./sites";
import { neighboursOf, newNeighbour } from "./neighbours";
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
    const home = world.plots.findIndex((p) => !p.water && world.districts[p.district]?.name === PIER_DISTRICT);
    const first = { plotId: home, ribbon: null, hex: "#fff", since: 0, fresh: false };
    const tiles = [...lanternTiles(world, [first]).values()].filter((t) => t.district === PIER_DISTRICT);
    expect(tiles.at(-1)!.last).toBe(true);
    expect(tiles.at(-1)!.lanterns.at(-1)).toBe(first);
    expect(tiles.flatMap((t) => t.lanterns).filter(Boolean)).toHaveLength(1);
  });
});

describe("piers and neighbours of every district", () => {
  const lit = (plotId: number, since: number) => ({ plotId, ribbon: null, hex: "#fff", since, fresh: false });
  it("stand on open water, one per district, and never share a tile", () => {
    const seen = new Set<number>();
    for (const d of Object.keys(PIER_SITES)) {
      expect(world.districts.some((x) => x.name === d)).toBe(true);
      const tiles = lanternPierTiles(world, d);
      expect(tiles, d).toHaveLength(6);
      for (const t of tiles) {
        expect(seen.has(t)).toBe(false);
        expect(world.roadOf[t]).toBe(-1);
        seen.add(t);
      }
    }
  });
  it("reads the pier out of a search or a link", () => {
    expect(pierDistrict("lantern pier")).toBe(PIER_DISTRICT);
    expect(pierDistrict("Coral Reach › Lantern Pier")).toBe("Coral Reach");
    expect(pierDistrict("Coral Reach")).toBeNull();
  });
  it("keeps the newest lights and mine when a pier is full", () => {
    const many = Array.from({ length: 30 }, (_, i) => lit(i, i));
    expect(hung(many, () => false).map((l) => l.plotId)).toEqual(many.slice(12).map((l) => l.plotId));
    const mine = hung(many, (id) => id === 3);
    expect(mine).toHaveLength(PIER_SLOTS);
    expect(mine[0].plotId).toBe(3);
    expect(mine.at(-1)!.plotId).toBe(29);
  });
  it("groups homes by resident and announces only someone new", () => {
    const d = world.districts.findIndex((x) => x.name === PIER_DISTRICT);
    const [a, b, c] = world.plots.filter((p) => p.district === d && !p.water).map((p) => p.id);
    const owners = new Map([[a, { name: "Me", mine: true }], [b, { name: "Mira", mine: false }], [c, { name: "Mira", mine: false }]]);
    const homes = [lit(a, 10), lit(b, 20), lit(c, 30)];
    const list = neighboursOf(world, homes, owners, PIER_DISTRICT);
    expect(list.map((x) => [x.mine, x.homes.length])).toEqual([[true, 1], [false, 2]]);
    expect(newNeighbour(world, homes, owners, 15)).toMatchObject({ district: PIER_DISTRICT, name: "Mira", since: 20 });
    // a second home of a known neighbour is no news
    expect(newNeighbour(world, homes, owners, 25)).toBeNull();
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
  it("are there in all thirteen languages", () => {
    const en = Object.keys(lanternRegistry.en!).sort();
    expect(Object.keys(lanternRegistry)).toHaveLength(13);
    for (const t of Object.values(lanternRegistry)) expect(Object.keys(t!).sort()).toEqual(en);
  });
});
