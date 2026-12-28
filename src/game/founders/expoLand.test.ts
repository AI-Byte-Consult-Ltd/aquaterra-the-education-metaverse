import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { plotPrice } from "@/game/economy/pricing";
import { plotSpots } from "@/game/home/things";
import { isCoastal } from "@/game/build/piers";
import { isleAt, tilePath } from "@/game/travel/network";
import { buildingFor, hasHouse, towerSite } from "@/game/world/buildings";
import { DEFAULT_WORLD, KINDS, findPlotByAddress, generateWorld } from "@/game/world/generator";
import { tileAt, tileX, tileY } from "@/game/world/tiles";
import { HOUSE_GROUND, VISIT } from "./expoLand";
import { HILLS } from "./hills";
import { HILL_ART } from "./hillsArt";
import { MONUMENTS, PARK_MID, PARK_ZOOM } from "./monuments";

const world = generateWorld(DEFAULT_WORLD);
const n = world.size;
const plots = world.plots.filter((p) => p.ground);

describe("the land of Expo Park and Expo Hills", () => {
  it("is 47 plots of land that keep their ids and prices", () => {
    expect(plots).toHaveLength(47);
    for (const p of plots) {
      expect(p.water).toBe(false);
      expect(p.address).toMatch(/^Expo (Park|Hills) \d+-\d+$/);
      expect(findPlotByAddress(world, p.address.replace(/Expo (Park|Hills)/, "Water Plot"))).toBe(p);
      expect(plotPrice(world, p)).toBeLessThanOrEqual(1020);
      expect(isCoastal(world, p)).toBe(false);
      expect(buildingFor(world, p)).toBeNull();
      expect(towerSite(p)).toBe(false);
    }
  });

  it("leaves no free tile under a monument", () => {
    // the foot of a monument is as wide as its picture; a tile reaches half a tile to each side
    const feet = [...MONUMENTS.map((m) => ({ ...m, r: (m.half * PARK_ZOOM) / (16 * Math.SQRT2) })), ...HILLS.filter((m) => m.id !== "greatwall").map((m) => ({ ...m, r: (HILL_ART[m.id].half * m.zoom) / (16 * Math.SQRT2) }))];
    let free = 0;
    for (const p of plots)
      for (const t of p.ground!) {
        free++;
        expect(p.tiles).toContain(t);
        const dx = tileX(n, t) - PARK_MID.x, dy = tileY(n, t) - PARK_MID.y;
        for (const m of feet) expect(Math.hypot(Math.max(0, Math.abs(dx - m.dx) - 0.5), Math.max(0, Math.abs(dy - m.dy) - 0.5)), `${m.id} ${dx},${dy}`).toBeGreaterThanOrEqual(m.r * 0.99);
      }
    expect(free).toBeGreaterThan(250);
  });

  it("puts houses and things on free ground alone", () => {
    for (const p of plots) {
      if (hasHouse(p)) expect(p.ground).toContain(tileAt(n, p.anchor.x, p.anchor.y));
      else expect(p.ground!.length).toBeLessThan(HOUSE_GROUND);
      for (const s of plotSpots(world, p)) expect(p.ground).toContain(tileAt(n, Math.floor(s.x), Math.floor(s.y)));
    }
  });

  it("counts the free tiles as the server does", () => {
    const sql = readFileSync("server/world/expo-ground.sql", "utf8");
    const rows = [...sql.split("AS v (id, free)")[0].matchAll(/\((\d{4}), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(rows).toEqual(plots.map((p) => [p.id, p.ground!.length]).sort((a, b) => a[0] - b[0]));
  });

  it("can be visited: one piece of land, on foot over the crystal bridge", () => {
    const [a, b] = [VISIT.hills, VISIT.park].map((q) => findPlotByAddress(world, q)!);
    expect(isleAt(world, a.anchor.x, a.anchor.y)).toBeGreaterThanOrEqual(0);
    expect(isleAt(world, a.anchor.x, a.anchor.y)).toBe(isleAt(world, b.anchor.x, b.anchor.y));
    const way = tilePath(world, "walk", tileAt(n, a.anchor.x, a.anchor.y), tileAt(n, b.anchor.x, b.anchor.y))!;
    expect(way.some((t) => KINDS[world.kind[t]] === "bridge")).toBe(true);
    expect(way.every((t) => world.expo!.has(t))).toBe(true);
  });
});
