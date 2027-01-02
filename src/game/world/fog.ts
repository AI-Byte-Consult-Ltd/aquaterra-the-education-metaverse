/**
 * Terra Incognita: land under a mist (regions with `fog`, see expansions.ts). It is drawn veiled on the
 * map and its plots and districts are not sold or travelled to until the city project that reaches it
 * (its region's `unveil`, the Bridge) is done. Then the mist lifts by itself: the site learns the
 * finished projects from the server (setProjectsDone), and the server syncs take the land's plots,
 * districts and transport, which the build scripts export marked with that project (veilOf), only
 * once that project is done.
 */
import type { Plot, World } from "./generator";
import { region } from "./regions";

/** City projects that are done (keys), as the server last told us. */
const done = new Set<string>();
const STORE = "aquaterra.projectsDone";
try {
  const saved = typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem(STORE) ?? "[]") : [];
  if (Array.isArray(saved)) for (const k of saved) if (typeof k === "string") done.add(k);
} catch { /* no storage: start veiled until the server answers */ }

/** Tell the map which city projects are done; true if that lifted or brought back a mist. */
export function setProjectsDone(keys: Iterable<string>): boolean {
  const next = new Set(keys);
  const changed = next.size !== done.size || [...next].some((k) => !done.has(k));
  if (!changed) return false;
  done.clear();
  for (const k of next) done.add(k);
  try { localStorage.setItem(STORE, JSON.stringify([...done])); } catch { /* private mode */ }
  return true;
}

/** The city project that charts this district's land, if it is a veiled land at all (done or not). */
export const veilOf = (w: World, d: number): string | null => {
  if (d < 0 || d >= w.districts.length) return null;
  const r = region(w.districts[d].biome);
  return r.fog ? r.unveil ?? "bridge" : null;
};
/** Is this district still under the mist (a veiled land whose project is not done yet)? */
export const isFogDistrict = (w: World, d: number): boolean => {
  const k = veilOf(w, d);
  return k !== null && !done.has(k);
};
export const isFogPlot = (w: World, p: Plot): boolean => isFogDistrict(w, p.district);
/** Is this tile under the mist (land of a fogged district, or its shore)? */
export const isFogTile = (w: World, i: number): boolean => isFogDistrict(w, w.district[i]);

/** Is this tile part of Terra Incognita (charted since or not)? The other veiled land, Signal Isle, has its own cloud (signalScene.ts). */
const isVeilTile = (w: World, i: number): boolean => veilOf(w, w.district[i]) === "bridge";
const isFogTileNow = (w: World, i: number): boolean => isVeilTile(w, i) && isFogTile(w, i);

/**
 * The land still under the mist as a box of tiles, and the middle of its land, or null if there is none.
 * all: also when it is charted (where the bridge to it stands).
 */
export function fogLand(w: World, all = false): { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number } | null {
  const n = w.size;
  const isFogTile = all ? isVeilTile : isFogTileNow;
  let x0 = n, y0 = n, x1 = -1, y1 = -1, sx = 0, sy = 0, c = 0;
  for (let i = 0; i < n * n; i++) {
    if (!isFogTile(w, i)) continue;
    const x = i % n;
    const y = (i - x) / n;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    if (w.height[i] >= 0) { sx += x; sy += y; c++; }
  }
  if (!c) return null;
  // the label sits on the land tile nearest to the middle
  const mx = sx / c, my = sy / c;
  let best = -1, bd = Infinity;
  for (let i = 0; i < n * n; i++) {
    if (!isFogTile(w, i) || w.height[i] < 0) continue;
    const x = i % n, y = (i - x) / n, d = (x - mx) ** 2 + (y - my) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return { x0, y0, x1, y1, cx: best % n, cy: Math.floor(best / n) };
}

/**
 * Where the bridge to Terra Incognita crosses the strait: the shortest crossing, straight along a row,
 * from a continent shore tile to a shore tile of the veiled land (middle rows preferred on a tie).
 */
export function bridgeSite(w: World): { from: { x: number; y: number }; to: { x: number; y: number } } | null {
  const land = fogLand(w, true);
  const isFogTile = isVeilTile;
  if (!land) return null;
  const n = w.size;
  const solid = (i: number) => w.height[i] >= 0 && w.district[i] >= 0;
  let best: { from: { x: number; y: number }; to: { x: number; y: number } } | null = null;
  let score = Infinity;
  for (let y = land.y0 + 8; y <= land.y1 - 8; y++) {
    let fx = -1;
    for (let x = land.x1; x >= land.x0; x--) if (isFogTile(w, y * n + x) && w.height[y * n + x] >= 0) { fx = x; break; }
    if (fx < 0) continue;
    let tx = -1;
    for (let x = fx + 1; x < Math.min(n, fx + 60); x++) {
      const i = y * n + x;
      if (solid(i) && !isFogTile(w, i) && w.zone[i] === 0) { tx = x; break; }
      if (solid(i)) break;
    }
    if (tx < 0) continue;
    const s = (tx - fx) + Math.abs(y - land.cy) * 0.05;
    if (tx - fx >= 6 && s < score) { score = s; best = { from: { x: tx, y }, to: { x: fx, y } }; }
  }
  return best;
}
