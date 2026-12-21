import type { World } from "../world/generator";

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
  for (let i = 0; i < n * n; i++) {
    if (i % n < n - 1) join(plotOf[i], plotOf[i + 1]);
    if (i + n < n * n) join(plotOf[i], plotOf[i + n]);
  }
  return [...near].sort((x, y) => x[0] - y[0]).map(([p, s]) => [p, ...[...s].sort((a, b) => a - b)]);
}
