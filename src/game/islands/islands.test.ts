import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld, kindName } from "@/game/world/generator";
import { findPlotByAddress } from "@/game/world/generator";
import { buildingsFor } from "@/game/world/buildings";
import { isleAt } from "@/game/travel/network";
import { inRing, tileAt, tileX, tileY } from "@/game/world/tiles";
import { planCost, type IslandRules } from "./api";
import { isExpoLand, isOpenWater, landMask, landTiles, randomIsland, tooSquare, type Cell } from "./ground";
import { applyIslands, FIRST_LOT, type IslandLot } from "./world";

const world = generateWorld(DEFAULT_WORLD);
const n = world.size;
const sea = world.plots.filter(isOpenWater);
const full = sea.filter((p) => landTiles(world, p).length === 64);
const lot = (id: number, parent: number, cells: Cell[], name: string | null = null): IslandLot => ({ id, parent, address: `Island Lot 1, ${world.plots[parent].address.slice(11)}`, name, x: cells[0][0], y: cells[0][1], cells });

describe("the coast of an island", () => {
  it("is never a rectangle, keeps to the free tiles, and hangs together", () => {
    for (let s = 0; s < 120; s++) {
      const open = landTiles(world, full[(s * 13) % full.length]);
      const count = 1 + (s % 44);
      const cells = randomIsland(n, open, [], count, (["beach", "forest", "hill", "peak"] as const)[s % 4], s);
      expect(cells).toHaveLength(count);
      expect(tooSquare(cells.map(([x, y]) => ({ x, y })))).toBe(false);
      const at = new Set(cells.map(([x, y]) => tileAt(n, x, y)));
      expect(at.size).toBe(count);
      for (const t of at) expect(open).toContain(t);
      const seen = new Set([[...at][0]]);
      for (const t of seen) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = tileAt(n, tileX(n, t) + dx, tileY(n, t) + dy); if (at.has(j)) seen.add(j); }
      expect(seen.size).toBe(count);
    }
  });

  it("differs from seed to seed", () => {
    const open = landTiles(world, full[0]);
    const shapes = new Set(Array.from({ length: 20 }, (_, s) => randomIsland(n, open, [], 20, "hill", s).map(([x, y]) => `${x},${y}`).sort().join(" ")));
    expect(shapes.size).toBeGreaterThan(15);
  });

  it("stays clear of natural land", () => {
    const near = sea.filter((p) => landMask(world, p) !== "f".repeat(16));
    expect(near.length).toBeGreaterThan(500);
    expect(landTiles(world, world.plots.find((p) => !p.water)!)).toEqual([]);
  });

  it("keeps the ground of Expo Park and Expo Hills for the monuments, on the same plots as the server", () => {
    const expo = world.plots.filter((p) => isExpoLand(world, p));
    expect(expo).toHaveLength(47);
    for (const p of expo) expect(landMask(world, p)).toBe("0".repeat(16));
    const sql = readFileSync("server/world/expo-land.sql", "utf8");
    expect(sql.match(/WHERE id IN \(([^)]*)\)/)![1].match(/\d+/g)!.map(Number)).toEqual(expo.map((p) => p.id).sort((a, b) => a - b));
  });
});

describe("islands on the world", () => {
  it("take their tiles from the water and give them back", () => {
    const plot = full.find((p) => inRing(n, p.tiles[0]))!;
    const other = full.find((p) => !inRing(n, p.tiles[0]))!;
    const before = [plot, other].map((p) => [...p.tiles]);
    const count = world.plots.length;
    const cells = randomIsland(n, landTiles(world, plot), [], 20, "peak", 3);
    const cells2 = randomIsland(n, landTiles(world, other), [], 1, "beach", 4);
    const changed = applyIslands(world, [lot(FIRST_LOT + 1, other.id, cells2), lot(FIRST_LOT, plot.id, cells, "Aurora")], () => 10);
    expect(changed).toHaveLength(21);
    expect(plot.tiles).toHaveLength(44);
    const land = world.plots[FIRST_LOT];
    expect(land).toMatchObject({ id: FIRST_LOT, water: false, island: plot.id, name: "Aurora", worth: 200 });
    expect(world.plots[FIRST_LOT + 1].tiles).toHaveLength(1);
    for (const p of world.plots) expect(p).toBeDefined();
    for (const t of land.tiles) expect(world.plotOf[t]).toBe(FIRST_LOT);
    expect(new Set(land.tiles.map((t) => kindName(world, t))).has("deep")).toBe(false);
    expect(findPlotByAddress(world, land.address)).toBe(land);
    // always reached by boat, whatever stands next to it
    expect(isleAt(world, other.anchor.x, other.anchor.y)).toBe(-1);
    expect(buildingsFor(world)[FIRST_LOT] ?? null).toBeNull();
    // the free water of the plot does not shrink because its own island stands there
    expect(landTiles(world, plot)).toHaveLength(64);
    // the same page asks again after a part was sold: the old object lives on
    applyIslands(world, [lot(FIRST_LOT, plot.id, cells.slice(0, 5))]);
    expect(world.plots[FIRST_LOT]).toBe(land);
    expect(land.tiles).toHaveLength(5);
    applyIslands(world, []);
    expect([plot.tiles, other.tiles]).toEqual(before);
    expect(world.plots.filter((p) => p.tiles.length)).toHaveLength(count);
    expect(plot.tiles.every((t) => world.plotOf[t] === plot.id && kindName(world, t) === "deep")).toBe(true);
  });
});

describe("the price of a plan", () => {
  const rules: IslandRules = {
    params: { island_fill_pct: 70, island_scale: 40, island_vote_hours: 72, island_group: 4 },
    kinds: [
      { kind: "beach", height: 1, tide: 500, goods: { stone: 40, sand: 40 }, days: 3, value: 60 },
      { kind: "hill", height: 3, tide: 3000, goods: { stone: 110, sand: 75, concrete: 30, steel: 10 }, days: 15, value: 200 },
    ],
  };
  it("is the whole price for new land and the difference for raised land", () => {
    expect(planCost(rules, [[1, 1, "beach"]], () => undefined)).toEqual({ need: { tide: 500, stone: 40, sand: 40 }, days: 1 });
    expect(planCost(rules, [[1, 1, "hill"], [2, 1, "hill"]], (x) => (x === 1 ? "beach" : undefined)).need).toEqual({ tide: 5500, stone: 180, sand: 110, concrete: 60, steel: 20 });
  });
});
