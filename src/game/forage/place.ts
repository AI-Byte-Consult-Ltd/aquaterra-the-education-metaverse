import { KINDS, type World } from "@/game/world/generator";
import { isFogTile } from "@/game/world/fog";

const FOREST = KINDS.indexOf("forest");
/** Distance to the first ring of trees that is searched, and the smallest gap between two finds, in tiles. */
const REACH = 9;
const GAP = 3;
/** Trees among the 81 tiles around a place that make it a wood. */
const WOOD = 40;

/** Even spread of 32-bit numbers from a text and a tile, the same on every device. */
function hash(text: string, tile: number): number {
  let h = 2166136261 ^ tile;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Where the finds of a day lie: forest tiles around (cx, cy), the same all day, other ones tomorrow.
 * Where no trees stand near (cx, cy), the walk goes to the nearest wood instead. Looks farther until there are enough trees. `blocked` keeps finds off the houses.
 */
export function placeFinds(world: World, cx: number, cy: number, day: string, count: number, blocked: (plotId: number, tile: number) => boolean): { x: number; y: number }[] {
  const n = world.size;
  // woods that residents planted on their islands are theirs: finds lie in the wild
  const free = (i: number) => world.kind[i] === FOREST && !world.raised?.has(i) && !isFogTile(world, i) && !(world.plotOf[i] >= 0 && blocked(world.plotOf[i], i));
  // the middle of the walk is the nearest real wood, not a lone tree
  const wood = (x: number, y: number) => {
    let trees = 0;
    for (let v = Math.max(0, y - 4); v <= Math.min(n - 1, y + 4); v++)
      for (let u = Math.max(0, x - 4); u <= Math.min(n - 1, x + 4); u++) if (world.kind[v * n + u] === FOREST) trees++;
    return trees >= WOOD;
  };
  let best = Infinity;
  let [mx, my] = [cx, cy];
  for (let i = 0; i < n * n; i++) {
    if (world.kind[i] !== FOREST) continue;
    const x = i % n;
    const y = (i - x) / n;
    const d = (x - cx) ** 2 + (y - cy) ** 2;
    if (d < best && free(i) && wood(x, y)) [best, mx, my] = [d, x, y];
  }
  if (best === Infinity) return [];
  let out: { x: number; y: number }[] = [];
  for (let r = REACH; out.length < count && r < n; r = Math.ceil(r * 1.4)) {
    const tiles: { x: number; y: number; h: number }[] = [];
    for (let y = Math.max(0, my - r); y <= Math.min(n - 1, my + r); y++)
      for (let x = Math.max(0, mx - r); x <= Math.min(n - 1, mx + r); x++) {
        const i = y * n + x;
        if (!free(i)) continue;
        tiles.push({ x, y, h: hash(day, i) });
      }
    tiles.sort((a, b) => a.h - b.h);
    out = [];
    for (const t of tiles) {
      if (out.every((o) => Math.max(Math.abs(o.x - t.x), Math.abs(o.y - t.y)) >= GAP)) out.push({ x: t.x, y: t.y });
      if (out.length === count) break;
    }
  }
  return out;
}
