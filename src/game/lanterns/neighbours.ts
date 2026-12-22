/** Who lives in a district, from the lit homes; and who moved in since I last looked. */
import type { World } from "@/game/world/generator";
import type { Lantern } from "./api";

export interface Neighbour { name: string; mine: boolean; /** Their homes here, oldest first. */ homes: Lantern[]; /** Moved in within the last days. */ fresh: boolean }
type Owner = { name: string; mine: boolean };

export const homesOf = (world: World, homes: Lantern[], district: string) => homes.filter((l) => world.districts[world.plots[l.plotId]?.district]?.name === district);

/** One line per resident, the newest first; my own homes lead. */
export function neighboursOf(world: World, homes: Lantern[], owners: ReadonlyMap<number, Owner>, district: string): Neighbour[] {
  const by = new Map<string, Neighbour>();
  for (const l of homesOf(world, homes, district)) {
    const o = owners.get(l.plotId);
    if (!o) continue;
    const key = o.mine ? "" : o.name;
    const known = by.get(key);
    if (known) known.homes.push(l);
    else by.set(key, { name: o.name, mine: o.mine, homes: [l], fresh: l.fresh });
  }
  return [...by.values()].sort((a, b) => Number(b.mine) - Number(a.mine) || b.homes[0].since - a.homes[0].since);
}

/** The latest resident who moved into a district where I own land, after `seen` (epoch seconds). */
export function newNeighbour(world: World, homes: Lantern[], owners: ReadonlyMap<number, Owner>, seen: number): { district: string; name: string; since: number } | null {
  const mine = new Set<string>();
  for (const [id, o] of owners) {
    const p = o.mine ? world.plots[id] : undefined;
    if (p && !p.water && world.districts[p.district]) mine.add(world.districts[p.district].name);
  }
  let best: { district: string; name: string; since: number } | null = null;
  for (const district of mine) for (const x of neighboursOf(world, homes, owners, district)) {
    const since = x.homes[0].since;
    if (!x.mine && since > seen && since > (best?.since ?? 0)) best = { district, name: x.name, since };
  }
  return best;
}
