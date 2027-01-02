/**
 * The veiled isle off the west coast: an abandoned island of cliffs, peaks, forests and palm shores up to the ice
 * wall, with a single glass skyscraper in its middle. Alexander drew its coast over the map (2 January 2027).
 * It rises out of the open sea after every other land, partly in the ring (tiles.ts), and is made of ordinary tiles.
 * Its 321 plots were squares of the sea: they become land here and keep their ids. Until the city project `signal`
 * is done (fog.ts) a bank of cloud covers all of it but the tip of the skyscraper; then the cloud lifts by itself.
 */
import type { World } from "./generator";
import { inRing, tileAt } from "./tiles";

/** The city project that lifts the cloud. */
export const SIGNAL = "signal";
/** Working name: the first explorers may give it another. */
export const ISLE_NAME = "Signal Isle";

/** The coast, in world tiles, as it was drawn. */
export const COAST: [number, number][] = [[-82, 133], [-74, 133], [-64, 137], [-51, 148], [-46, 157], [-43, 177], [-35, 196], [2, 227], [21, 246], [31, 262], [32, 270], [30, 281], [26, 285], [14, 282], [8, 278], [5, 279], [-10, 273], [-24, 270], [-29, 271], [-33, 276], [-33, 285], [-29, 294], [17, 354], [25, 376], [25, 381], [23, 383], [15, 383], [-5, 376], [-13, 376], [-16, 380], [-17, 386], [-5, 420], [-10, 423], [-28, 415], [-43, 401], [-53, 386], [-72, 332], [-72, 324], [-70, 320], [-54, 305], [-54, 303], [-60, 297], [-66, 294], [-79, 281], [-82, 276], [-87, 259], [-80, 247], [-80, 237], [-84, 226], [-94, 214], [-91, 211], [-86, 211], [-79, 214], [-70, 214], [-67, 211], [-64, 202], [-65, 185], [-80, 149], [-83, 139]];

/** Where the skyscraper stands, and the height of the level ground around it in map pixels. */
export const TOWER_AT = { x: -38, y: 240, z: 44 };
/** The stone bridge from Goldgrass Plains, the nearest shore of the continent. */
export const ISLE_BRIDGE = { from: { x: 25, y: 226 }, to: { x: 0, y: 226 } };

/** Peaks and hills: x, y, radius in tiles, height in map pixels. */
const PEAKS: [number, number, number, number][] = [
  [-62, 224, 9, 215], [-47, 212, 8, 165], [-72, 250, 8, 190], [-60, 264, 7, 140], [-27, 222, 7, 95], [-56, 176, 7, 120], [-70, 152, 7, 150], [-61, 196, 5, 85],
  [-12, 250, 7, 74], [14, 263, 7, 60], [-68, 276, 5, 90], [-46, 324, 9, 205], [-34, 346, 8, 175], [-58, 338, 7, 150], [-22, 326, 6, 70], [-36, 374, 8, 130], [-4, 358, 7, 84], [-24, 400, 6, 70], [12, 372, 5, 46],
];
/** Tarns: x, y, radius, height of the water. */
const LAKES: [number, number, number, number][] = [[-20, 262, 5.2, 16], [-46, 356, 4.6, 40], [-8, 340, 3.6, 18], [-54, 158, 3, 26]];
/** Streams from the mountains down to a lake or the sea: x, y, height. */
const STREAMS: [number, number, number][][] = [
  [[-58, 232, 128], [-54, 243, 84], [-50, 253, 50], [-38, 259, 34], [-26, 261, 19]],
  [[-20, 264, 15], [-17, 269, 9], [-15, 273, 3]],
  [[-44, 332, 120], [-47, 343, 78], [-46, 353, 42]],
  [[-43, 358, 39], [-30, 361, 26], [-16, 366, 14], [-10, 375, 4]],
];

const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (x: number, y: number) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise 0..1. */
export const isleNoise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
const noise = isleNoise;
const along = (ax: number, ay: number, bx: number, by: number, x: number, y: number) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return [Math.hypot(x - ax - dx * t, y - ay - dy * t), t];
};
/** Distance to the coast in tiles, inside above 0, the drawn line made ragged. */
export function shoreAt(x: number, y: number): number {
  let d = Infinity, inside = false;
  for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
    const [ax, ay] = COAST[i], [bx, by] = COAST[j];
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    d = Math.min(d, (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2);
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  d = Math.sqrt(d);
  // far outside: no need to ruffle the line
  if (!inside && d > 4) return -d;
  return (inside ? d : -d) + (noise(x / 5 + 200, y / 5 + 90) - 0.42) * 3.2 + (noise(x / 2 + 50, y / 2 + 400) - 0.5) * 1.2;
}

export type IsleKind = "land" | "forest" | "hill" | "mountain" | "peak" | "beach" | "lake" | "river";
export interface IsleTile { x: number; y: number; kind: IsleKind; /** Height over the sea, map pixels. */ z: number; /** Tiles to the coast. */ shore: number }

let made: IsleTile[] | null = null;
/** Every tile of the isle. */
export function isleTiles(): IsleTile[] {
  if (made) return made;
  const z = new Map<number, number>(), shore = new Map<number, number>(), water = new Map<number, IsleKind>();
  const key = (x: number, y: number) => (y + 200) * 1000 + x + 200;
  const list: [number, number][] = [];
  for (let y = 128; y <= 428; y++)
    for (let x = -100; x <= 38; x++) {
      const d = shoreAt(x, y);
      if (d <= 0) continue;
      list.push([x, y]);
      shore.set(key(x, y), d);
      let h = 9 + (noise(x / 9, y / 9) - 0.3) * 26 + (noise(x / 3.5 + 9, y / 3.5) - 0.5) * 7;
      for (const [px, py, r, a] of PEAKS) {
        const e = Math.hypot(x - px, y - py) / r;
        if (e > 2.6) continue;
        // ridges run down from every peak
        const ridge = 1 - Math.abs(noise(x / 3.2 + px, y / 3.2 + py) * 2 - 1);
        h += a * Math.exp(-e * e * 1.25) * (0.55 + 0.6 * ridge ** 1.4);
      }
      // gentle beaches in some bays, sheer cliffs elsewhere
      const cliff = smooth(0.42, 0.6, noise(x / 16 + 31, y / 16 + 7));
      h *= lerp(smooth(0, 7, d), 0.35 + 0.65 * smooth(0, 1.6, d), cliff);
      h += cliff * (22 + 26 * noise(x / 7 + 3, y / 7 + 77)) * smooth(0, 1.4, d) * (1 - smooth(7, 16, d));
      h = lerp(TOWER_AT.z, h, smooth(4.5, 11, Math.hypot(x - TOWER_AT.x, y - TOWER_AT.y)));
      for (const [lx, ly, r, lz] of LAKES) {
        const e = Math.hypot(x - lx, y - ly) + (noise(x / 2.5, y / 2.5) - 0.5) * 2;
        if (e < r) { h = lz; water.set(key(x, y), "lake"); }
        else h = lerp(lz + 3, h, smooth(r, r + 4, e));
      }
      for (const s of STREAMS)
        for (let i = 0; i + 1 < s.length; i++) {
          const [e, t] = along(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], x, y), sz = lerp(s[i][2], s[i + 1][2], t);
          if (e < 0.75 && !water.has(key(x, y))) { h = sz; water.set(key(x, y), "river"); }
          else if (e < 3.5 && !water.has(key(x, y))) h = lerp(Math.max(h * 0.4, sz + 4), h, smooth(0.75, 3.5, e));
        }
      // steps, as the slopes of our first lands
      z.set(key(x, y), Math.max(5, Math.round(h / 3) * 3));
    }
  made = list.map(([x, y]) => {
    const k = key(x, y), h = z.get(k)!, d = shore.get(k)!, wet = water.get(k);
    if (wet) return { x, y, kind: wet, z: h, shore: d };
    const drop = Math.max(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => Math.abs(h - (z.get(key(x + a, y + b)) ?? 0))));
    const near = Math.hypot(x - TOWER_AT.x, y - TOWER_AT.y);
    const wood = noise(x / 11 + 70, y / 11 + 12);
    const kind: IsleKind = h > 168 ? "peak" : h < 12 && d < 3 ? "beach" : drop > 20 || h > 124 ? "mountain"
      : near > 4 && (wood > 0.52 ? hash(x, y) < 0.94 : wood > 0.4 ? hash(x, y) < 0.3 : hash(x, y) < 0.07) ? "forest" : h > 62 ? "hill" : "land";
    return { x, y, kind, z: h, shore: d };
  });
  return made;
}

/** What `height` a tile needs to be drawn at z (the renderer makes mountains steeper, see elevationOf). */
const heightFor = (z: number) => { const h = (z - 4) / 70; return h <= 0.4 ? h : (h + 0.64) / 2.6; };

/** Turns the sea and the water plots under the isle into land. Worlds of another shape are left alone. */
export function raiseSignalIsle(world: World, K: Record<IsleKind, number>) {
  const n = world.size, tiles = isleTiles();
  const at = tiles.map((t) => tileAt(n, t.x, t.y));
  if (!at.every((t) => t >= 0 && world.plots[world.plotOf[t]]?.water && world.plots[world.plotOf[t]].address.startsWith("Water Plot "))) return;
  const id = world.districts.length, zone = 2 + world.expansions.length;
  world.districts.push({ id, name: ISLE_NAME, biome: "signal", x: TOWER_AT.x, y: TOWER_AT.y, capital: false });
  world.expansions.push({ name: ISLE_NAME, zone, lagoon: false, districts: [id] });
  const own = new Map<number, IsleTile[]>();
  tiles.forEach((t, i) => {
    world.kind[at[i]] = K[t.kind];
    world.height[at[i]] = heightFor(t.z);
    world.district[at[i]] = id;
    world.zone[at[i]] = zone;
    const p = world.plotOf[at[i]];
    own.set(p, [...(own.get(p) ?? []), t]);
  });
  let number = 0;
  for (const [pid, on] of [...own].sort(([a], [b]) => a - b)) {
    const p = world.plots[pid];
    // the main tile: dry, as near to the middle of the plot as it gets
    const dry = on.filter((t) => t.kind !== "lake" && t.kind !== "river"), from = dry.length ? dry : on;
    const mx = on.reduce((s, t) => s + t.x, 0) / on.length, my = on.reduce((s, t) => s + t.y, 0) / on.length;
    const far = (t: IsleTile) => (t.x - mx) ** 2 + (t.y - my) ** 2;
    const a = from.reduce((s, t) => (far(t) < far(s) ? t : s));
    const count = (...k: IsleKind[]) => on.filter((t) => k.includes(t.kind)).length * 2 > on.length;
    Object.assign(p, {
      address: `${ISLE_NAME} ${++number}`,
      number,
      district: id,
      water: false,
      waterView: on.length < p.tiles.length,
      landscape: on.length < p.tiles.length ? "beachfront" : count("mountain", "peak") ? "mountain" : count("forest") ? "forest" : "meadow",
      anchor: { x: a.x, y: a.y },
    } satisfies Partial<typeof p>);
  }
}

/** Tiles of the isle that lie in the ring, for the passes that only know the charted square. */
export const isleRing = (n: number) => isleTiles().map((t) => tileAt(n, t.x, t.y)).filter((t) => inRing(n, t));
