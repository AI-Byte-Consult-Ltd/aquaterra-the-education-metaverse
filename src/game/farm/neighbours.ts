import type { World } from "../world/generator";
import { RIM_SEA, tileAt } from "../world/tiles";

/** Plots that share a border (a tile edge), as rows [plot, neighbour, ...]: every pair once, the smaller id first. */
export function neighbourRows(world: Pick<World, "size" | "plotOf">): number[][] {
  const { size: n, plotOf } = world;
  const near = new Map<number, Set<number>>();
  const join = (a: number, b: number) => {
    if (a < 0 || b < 0 || a === b) return;
    const lo = Math.min(a, b);
    if (!near.has(lo)) near.set(lo, new Set());
    near.get(lo)!.add(Math.max(a, b));
  };
  const at = (x: number, y: number) => plotOf[tileAt(n, x, y)] ?? -1;
  for (let y = -RIM_SEA; y < n + RIM_SEA; y++)
    for (let x = -RIM_SEA; x < n + RIM_SEA; x++) {
      const p = at(x, y);
      if (p < 0) continue;
      join(p, at(x + 1, y));
      join(p, at(x, y + 1));
    }
  return [...near].sort((x, y) => x[0] - y[0]).map(([p, s]) => [p, ...[...s].sort((a, b) => a - b)]);
}
