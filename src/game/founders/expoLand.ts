/**
 * The land of Expo Park and Expo Hills. The world generator knows these 47 plots as squares of the sea; here they become
 * land: tiles to walk on with their heights, an address of land, and the free ground where a house or a field may stand.
 * No monument, path, pond or cliff is free ground (hillsPlan.json, made by tools/expo-hills; the park is reckoned below).
 * Ids, sizes, prices and owners stay as they were. The server keeps the same list in server/world/expo-ground.sql.
 */
import type { World } from "../world/generator";
import plan from "./hillsPlan.json";
import { MONUMENTS, PARK, PARK_MID, PARK_NAME, PARK_ZOOM, inPark } from "./monuments";

/** Height of the garden above the sea, in map pixels. */
export const QUAY = 6;
/** The crystal bridge from the gate of Expo Hills to the avenue of Expo Park, in tiles from the middle of the park. */
export const BRIDGE = { from: { x: -13.4, y: 0.45 }, to: { x: -6.7, y: 0 } };
/** A house, a field or a company needs this many free tiles on its plot; a field grows on the free tiles alone. */
export const HOUSE_GROUND = 4;
/** Where a visit to each of the two leads: a plot near the bridge and one by the avenue. */
export const VISIT = { hills: "Expo Hills 45-29", park: `${PARK_NAME} 48-29` };
/** The sea grid of the generator (WATER_CELL). */
const CELL = 8;

export interface ExpoTile {
  /** The kind of sea this tile was: the map paints it under the island. */
  sea: number;
  /** Height of its middle above the sea, in map pixels. */
  z: number;
  /** A house or a field may stand here. */
  free: boolean;
}

/** How near the foot of a monument of the park comes to this tile, 0 or less: they touch. */
const room = (dx: number, dy: number) =>
  Math.min(...MONUMENTS.map((m) => Math.hypot(Math.max(0, Math.abs(dx - m.dx) - 0.5), Math.max(0, Math.abs(dy - m.dy) - 0.5)) - Math.max(1.55, (m.half * PARK_ZOOM) / (16 * Math.SQRT2))));

/** The avenue, the cross paths and the terraces belong to the visitors, the lawn between them is free ground. */
const parkFree = (x: number, y: number) => {
  const dx = x - PARK_MID.x, dy = y - PARK_MID.y;
  return Math.abs(dy) > 1.3 && room(dx, dy) > 0 && !MONUMENTS.some((m) => Math.sign(m.dy) === Math.sign(dy) && Math.abs(dy) < 3 && Math.abs(dx - m.dx) < 0.92);
};

/** Every tile of the two places: x, y, height, free, and whether a resident can stand there. */
function tiles(): [x: number, y: number, z: number, free: boolean, walk: boolean][] {
  const out: ReturnType<typeof tiles> = [];
  plan.tiles.forEach(([y, a], i) => [...plan.ground[i]].forEach((g, k) => out.push([a + k, y, plan.heights[i][k], g === "o", g !== "."])));
  for (let y = PARK.y0; y <= PARK.y1; y++) for (let x = PARK.x0; x <= PARK.x1; x++) out.push([x, y, QUAY, parkFree(x, y), room(x - PARK_MID.x, y - PARK_MID.y) > 0]);
  return out;
}

/** Turns the plots under the two places into land. Worlds of another shape are left alone. */
export function raiseExpo(world: World, land: number, bridge: number) {
  const n = world.size, all = tiles(), ids = new Set<number>();
  const named = (x: number, y: number) => {
    const p = world.plots[world.plotOf[y * n + x]];
    return p?.address === `Water Plot ${Math.floor(x / CELL) + 1}-${Math.floor(y / CELL) + 1}` ? p : null;
  };
  if (!all.every(([x, y]) => x < n && y < n && named(x, y))) return;
  const walk = new Set<number>();
  world.expo = new Map();
  for (const [x, y, z, free, stand] of all) {
    const t = y * n + x;
    world.expo.set(t, { sea: world.kind[t], z, free });
    world.kind[t] = land;
    world.height[t] = z / 100;
    ids.add(world.plotOf[t]);
    if (stand) walk.add(t);
  }
  // the strait under the bridge: a way on foot between the two
  for (let x = Math.round(PARK_MID.x + BRIDGE.from.x); x < PARK.x0; x++) for (const y of [228, 229]) {
    const t = y * n + x;
    if (world.expo.has(t)) continue;
    world.expo.set(t, { sea: world.kind[t], z: QUAY, free: false });
    world.kind[t] = bridge;
  }
  for (const id of ids) {
    const p = world.plots[id];
    const ground = p.tiles.filter((t) => world.expo!.get(t)?.free);
    const cx = p.tiles.reduce((s, t) => s + (t % n), 0) / p.tiles.length, cy = p.tiles.reduce((s, t) => s + Math.floor(t / n), 0) / p.tiles.length;
    // the main tile, where a house stands and visitors arrive: on free ground with free ground around it, else where one can walk
    const beside = (t: number) => [1, -1, n, -n].filter((d) => ground.includes(t + d)).length;
    const far = (t: number) => (t % n - cx) ** 2 + (Math.floor(t / n) - cy) ** 2;
    const on = p.tiles.filter((t) => world.expo!.has(t)), paths = on.filter((t) => walk.has(t));
    const from = ground.length ? ground : paths.length ? paths : on;
    const a = from.reduce((s, t) => (beside(t) * 100 - far(t) > beside(s) * 100 - far(s) ? t : s));
    const park = on.some((t) => inPark(t % n, Math.floor(t / n)));
    Object.assign(p, {
      address: `${park ? PARK_NAME : "Expo Hills"} ${p.address.slice("Water Plot ".length)}`,
      water: false,
      landscape: park ? "meadow" : "hillside",
      ground,
      anchor: { x: a % n, y: Math.floor(a / n) },
    } satisfies Partial<typeof p>);
  }
}
