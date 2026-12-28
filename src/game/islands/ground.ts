/**
 * Where a resident's island may rise, and its random coast. The server checks the same rules (server/build/islands.sql):
 * open-water plots only, four tiles clear of every natural coast (piers and boats need that water), at most
 * a part of the plot, never a filled rectangle.
 */
import { inHills } from "@/game/founders/hills";
import { inPark } from "@/game/founders/monuments";
import { isWater } from "@/game/travel/network";
import { WATER_CELL, type Plot, type World } from "@/game/world/generator";
import { tileAt, tileX, tileY } from "@/game/world/tiles";

export const LAND_KINDS = ["beach", "meadow", "forest", "hill", "mountain", "peak"] as const;
export type LandKind = (typeof LAND_KINDS)[number];
export const LAND_HEIGHT: Record<LandKind, number> = { beach: 1, meadow: 2, forest: 2, hill: 3, mountain: 4, peak: 5 };

/** Open water kept between a natural coast and an island, in tiles. */
export const COAST_GAP = 4;

/** Could an island ever rise on a plot like this one? Lakes belong to the land around them. */
export const isOpenWater = (p: Plot) => p.water && p.address.startsWith("Water Plot ");

/** The ground of Expo Park and Expo Hills carries monuments: no farm, no platform and no island on its plots (server/world/expo-land.sql). */
export const isExpoLand = (world: World, p: Plot) =>
  p.tiles.some((t) => inPark(tileX(world.size, t), tileY(world.size, t)) || inHills(tileX(world.size, t), tileY(world.size, t)));

const free = (world: World, x: number, y: number) => {
  for (let dy = -COAST_GAP; dy <= COAST_GAP; dy++)
    for (let dx = -COAST_GAP; dx <= COAST_GAP; dx++) {
      const t = tileAt(world.size, x + dx, y + dy);
      if (t >= 0 && !world.raised?.has(t) && !isWater(world.kind[t])) return false;
    }
  return true;
};

/** The tiles of a water plot, islands on it included, that may become land. */
export function landTiles(world: World, plot: Plot): number[] {
  if (!isOpenWater(plot) || isExpoLand(world, plot)) return [];
  const all = world.raised ? [...plot.tiles, ...[...world.raised].filter(([, parent]) => parent === plot.id).map(([t]) => t)] : plot.tiles;
  return all.filter((t) => free(world, tileX(world.size, t), tileY(world.size, t)));
}

/** The same tiles as 16 hex digits, row by row through the plot's square of the sea grid. */
export function landMask(world: World, plot: Plot): string {
  const bits = new Array<number>(WATER_CELL * WATER_CELL).fill(0);
  const cell = (v: number) => ((v % WATER_CELL) + WATER_CELL) % WATER_CELL;
  for (const t of landTiles(world, plot)) bits[cell(tileY(world.size, t)) * WATER_CELL + cell(tileX(world.size, t))] = 1;
  let hex = "";
  for (let k = 0; k < bits.length; k += 4) hex += (bits[k] * 8 + bits[k + 1] * 4 + bits[k + 2] * 2 + bits[k + 3]).toString(16);
  return hex;
}

export type Cell = [x: number, y: number, kind: LandKind];

/** Does this land fill its box like a drawn rectangle? The server turns such a shape down. */
export function tooSquare(cells: { x: number; y: number }[]): boolean {
  if (cells.length < 4) return false;
  const xs = cells.map((c) => c.x), ys = cells.map((c) => c.y);
  return cells.length * 10 > (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1) * 9;
}

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A ragged piece of land of `count` tiles on the free tiles given, grown outwards from `from` (land that stands
 * already) or from a random spot. Another seed gives another coast. `top` is the highest ground wanted: it lies
 * inside, lower ground and beaches towards the sea.
 */
export function growIsland(n: number, open: number[], from: number[], count: number, top: LandKind, seed: number): Cell[] {
  const r = random(seed);
  const can = new Set(open);
  const land = new Set(from);
  const around = (t: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => tileAt(n, tileX(n, t) + dx, tileY(n, t) + dy));
  // each direction out of the middle has its own pull, so the coast runs out into capes and draws back into bays
  const waves = [1, 2, 3].map((k) => ({ k, a: r() / k, ph: r() * Math.PI * 2 }));
  const added: number[] = [];
  const add = (t: number) => { can.delete(t); land.add(t); added.push(t); };
  for (const t of from) can.delete(t);
  if (!from.length && open.length) {
    const mid = (f: (n: number, t: number) => number) => open.reduce((s, t) => s + f(n, t), 0) / open.length;
    const [mx, my] = [mid(tileX), mid(tileY)];
    const near = [...open].sort((a, b) => Math.hypot(tileX(n, a) - mx, tileY(n, a) - my) - Math.hypot(tileX(n, b) - mx, tileY(n, b) - my));
    add(near[Math.floor(r() * Math.min(near.length, 9))]);
  }
  while (added.length < count) {
    const all = [...land];
    const cx = all.reduce((s, t) => s + tileX(n, t), 0) / all.length;
    const cy = all.reduce((s, t) => s + tileY(n, t), 0) / all.length;
    const edge = new Map<number, number>();
    for (const t of all) for (const j of around(t)) if (can.has(j)) edge.set(j, (edge.get(j) ?? 0) + 1);
    if (!edge.size) break;
    let best = -1;
    let score = -Infinity;
    for (const [t, sides] of edge) {
      const dx = tileX(n, t) - cx, dy = tileY(n, t) - cy;
      const dir = Math.atan2(dy, dx);
      const pull = waves.reduce((s, w) => s + w.a * Math.sin(w.k * dir + w.ph), 0);
      const s = pull * 2.2 + sides * 0.5 - Math.hypot(dx, dy) * 0.55 + r() * 1.3;
      if (s > score) [score, best] = [s, t];
    }
    add(best);
  }
  // steps from the sea decide how high the ground may stand
  const deep = new Map<number, number>();
  let front = [...land].filter((t) => around(t).some((j) => !land.has(j)));
  for (let d = 1; front.length; d++) {
    front.forEach((t) => deep.set(t, d));
    front = [...new Set(front.flatMap(around))].filter((j) => land.has(j) && !deep.has(j));
  }
  const max = LAND_HEIGHT[top];
  const ranked = [...added].sort((a, b) => deep.get(b)! - deep.get(a)! || a - b);
  const share = (k: number) => Math.max(1, Math.round(added.length * k));
  const kinds = new Map<number, LandKind>();
  ranked.forEach((t, k) => {
    const inner = deep.get(t)! > 1;
    let kind: LandKind = "beach";
    if (max >= 2 && (inner || r() < 0.45)) kind = top === "forest" || r() < 0.3 ? "forest" : "meadow";
    if (top === "meadow" && kind === "forest") kind = "meadow";
    if (max >= 3 && k < share(0.4)) kind = "hill";
    if (max >= 4 && k < share(0.22)) kind = "mountain";
    if (max >= 5 && k < share(0.07)) kind = "peak";
    if (max === 2 && k === 0) kind = top;
    kinds.set(t, kind);
  });
  return added.map((t) => [tileX(n, t), tileY(n, t), kinds.get(t)!]);
}

/** A coast that the server takes: the seed moves on until the land is no filled rectangle. */
export function randomIsland(n: number, open: number[], from: number[], count: number, top: LandKind, seed: number): Cell[] {
  let cells: Cell[] = [];
  for (let k = 0; k < 12; k++) {
    cells = growIsland(n, open, from, count, top, seed + k * 7919);
    if (!tooSquare([...from.map((t) => ({ x: tileX(n, t), y: tileY(n, t) })), ...cells.map(([x, y]) => ({ x, y }))])) break;
  }
  return cells;
}
