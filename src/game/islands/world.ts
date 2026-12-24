/**
 * Puts the islands that residents raised (server/build/islands.sql) on the generated world. The land of an island is
 * taken out of its water plot and becomes lots of its own, with ids from FIRST_LOT on, so nothing generated changes.
 */
import { isles } from "@/game/travel/network";
import { KINDS, type Kind, type Plot, type World } from "@/game/world/generator";
import { tileAt } from "@/game/world/tiles";
import { LAND_HEIGHT, type Cell, type LandKind } from "./ground";

/** Ids of island lots start here; the ids below stay free for lands generated later. */
export const FIRST_LOT = 20000;

export interface IslandLot {
  id: number;
  /** The water plot the land rose from. */
  parent: number;
  address: string;
  name: string | null;
  x: number;
  y: number;
  cells: Cell[];
}

/** Ground of each kind on the map, and its terrain height. */
export const GROUND: Record<LandKind, { kind: Kind; height: number }> = {
  beach: { kind: "beach", height: 0.01 },
  meadow: { kind: "land", height: 0.05 },
  forest: { kind: "forest", height: 0.07 },
  hill: { kind: "hill", height: 0.2 },
  mountain: { kind: "mountain", height: 0.42 },
  peak: { kind: "peak", height: 0.6 },
};

/** Stands in for the ids between the generated plots and the lots: no tiles, so it is never drawn, listed or picked. */
const NO_PLOT: Plot = { id: -1, address: "\0", number: 0, road: -1, district: -1, tiles: [], anchor: { x: 0, y: 0 }, landscape: "deepSea", waterView: false, water: true, distance: 0 };

interface Before { kind: number; height: number; parent: number }
const before = new WeakMap<World, Map<number, Before>>();

/** Set the lots on the world; earlier ones are taken off first. Returns every tile that may look different. */
export function applyIslands(world: World, lots: IslandLot[], worth: (kind: LandKind) => number = () => 0): number[] {
  const n = world.size;
  // pieces of natural land are measured without the islands, as the travel server knows them
  isles(world);
  const old = before.get(world) ?? new Map<number, Before>();
  for (const [t, b] of old) {
    world.kind[t] = b.kind;
    world.height[t] = b.height;
    world.plotOf[t] = b.parent;
    world.plots[b.parent].tiles.push(t);
  }
  const touched = new Set(old.keys());
  const parents = new Set([...old.values()].map((b) => b.parent));
  const next = new Map<number, Before>();
  world.raised = new Map();
  const known = new Map(world.plots.slice(FIRST_LOT).map((p) => [p.id, p]));
  world.plots.length = Math.min(world.plots.length, FIRST_LOT);
  while (lots.length && world.plots.length < FIRST_LOT) world.plots.push(NO_PLOT);
  for (const lot of [...lots].sort((a, b) => a.id - b.id)) {
    const parent = world.plots[lot.parent];
    if (lot.id < world.plots.length || !parent?.water) continue;
    const tiles: number[] = [];
    let ground = 0;
    for (const [x, y, kind] of lot.cells) {
      const t = tileAt(n, x, y);
      if (t < 0 || world.plotOf[t] !== parent.id || !GROUND[kind]) continue;
      next.set(t, { kind: world.kind[t], height: world.height[t], parent: parent.id });
      world.kind[t] = KINDS.indexOf(GROUND[kind].kind);
      world.height[t] = GROUND[kind].height;
      world.plotOf[t] = lot.id;
      world.raised.set(t, parent.id);
      touched.add(t);
      tiles.push(t);
      ground += worth(kind);
    }
    if (!tiles.length) continue;
    parents.add(parent.id);
    const at = lot.cells.find(([x, y]) => x === lot.x && y === lot.y);
    // the same object while the page is open: windows and the selection hold on to it
    const plot = Object.assign(known.get(lot.id) ?? ({} as Plot), {
      id: lot.id,
      address: lot.address,
      number: Number(/^Island Lot (\d+)/.exec(lot.address)?.[1] ?? 1),
      road: -1,
      district: -1,
      tiles,
      anchor: { x: lot.x, y: lot.y },
      landscape: at && LAND_HEIGHT[at[2]] >= 4 ? "mountain" : "island",
      waterView: true,
      water: false,
      island: lot.parent,
      name: lot.name ?? undefined,
      worth: ground,
      distance: parent.distance,
    } satisfies Plot);
    while (world.plots.length < lot.id) world.plots.push(NO_PLOT);
    world.plots.push(plot);
  }
  for (const id of parents) world.plots[id].tiles = [...new Set(world.plots[id].tiles)].filter((t) => world.plotOf[t] === id).sort((a, b) => a - b);
  before.set(world, next);
  return [...touched];
}
