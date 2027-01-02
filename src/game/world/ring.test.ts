import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld } from "./generator";
import { EXPANSIONS, RING_AFTER } from "./expansions";
import { ISLE_NAME } from "./signalIsle";
import { RIM_SEA, inRing, onDisk, tileAt, tileCount, tileX, tileY } from "./tiles";
import { tilePath } from "../travel/network";

const world = generateWorld(DEFAULT_WORLD);
const n = world.size;
const ring = world.plots.filter((p) => inRing(n, p.tiles[p.tiles.length - 1]));

describe("the sea between the charted square and the ice", () => {
  it("numbers its tiles after the square's, both ways", () => {
    expect(tileAt(n, 3, 5)).toBe(5 * n + 3);
    for (const [x, y] of [[-1, 0], [n, 7], [-RIM_SEA, -RIM_SEA], [n + RIM_SEA - 1, n + RIM_SEA - 1], [100, -20]]) {
      const t = tileAt(n, x, y);
      expect(t).toBeGreaterThanOrEqual(n * n);
      expect(t).toBeLessThan(tileCount(n));
      expect([tileX(n, t), tileY(n, t)]).toEqual([x, y]);
    }
    expect(tileAt(n, -RIM_SEA - 1, 0)).toBe(-1);
    expect(tileAt(n, 0, n + RIM_SEA)).toBe(-1);
  });

  it("is all water plots, numbered after every older plot", () => {
    expect(EXPANSIONS.length).toBeGreaterThanOrEqual(RING_AFTER);
    // the server's registry knows these numbers: they never move
    expect(ring[0].id).toBe(7736);
    expect(ring.length).toBe(2328);
    expect(ring.every((p, k) => p.id === 7736 + k)).toBe(true);
    expect(ring.filter((p) => p.tiles.length === 64).length).toBe(2104);
    for (const p of ring) {
      if (!p.address.startsWith(ISLE_NAME)) expect(p.address.startsWith("Water Plot Outer ") && p.water && p.district === -1 && p.landscape === "deepSea").toBe(true);
      expect(p.tiles.includes(tileAt(n, p.anchor.x, p.anchor.y))).toBe(true);
      for (const t of p.tiles) {
        expect(world.plotOf[t]).toBe(p.id);
        expect(onDisk(n, tileX(n, t), tileY(n, t))).toBe(true);
      }
    }
    expect(new Set(world.plots.map((p) => p.address)).size).toBe(world.plots.length);
  });

  it("can be sailed to", () => {
    const from = world.plots.find((p) => p.water && p.landscape === "deepSea")!;
    const to = ring[ring.length - 1];
    const path = tilePath(world, "boat", tileAt(n, from.anchor.x, from.anchor.y), tileAt(n, to.anchor.x, to.anchor.y))!;
    expect(path[path.length - 1]).toBe(tileAt(n, to.anchor.x, to.anchor.y));
    expect(path.every((t) => onDisk(n, tileX(n, t), tileY(n, t)))).toBe(true);
  });
});
