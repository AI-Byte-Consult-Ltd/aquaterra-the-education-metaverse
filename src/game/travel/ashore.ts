import { tileAt } from "../world/tiles";
import type { World } from "../world/generator";
import { isWater } from "./network";

/** Nobody stands on the sea: a figure on a water tile steps to the nearest land within `reach` tiles, or sits in a boat. */
export function ashore(world: World, x: number, y: number, reach = 4): { x: number; y: number; afloat: boolean } {
  const n = world.size;
  const wet = (ix: number, iy: number) => isWater(world.kind[tileAt(n, ix, iy)]);
  const ix = Math.round(x);
  const iy = Math.round(y);
  const inside = (a: number, b: number) => tileAt(n, a, b) >= 0;
  if (!inside(ix, iy) || !wet(ix, iy)) return { x, y, afloat: false };
  let best: { x: number; y: number; d: number } | null = null;
  for (let dy = -reach; dy <= reach; dy++)
    for (let dx = -reach; dx <= reach; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > reach || (best && d >= best.d) || !inside(ix + dx, iy + dy) || wet(ix + dx, iy + dy)) continue;
      best = { x: ix + dx, y: iy + dy, d };
    }
  return best ? { x: best.x, y: best.y, afloat: false } : { x, y, afloat: true };
}
