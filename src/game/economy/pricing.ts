import type { Biome, Plot, World } from "@/game/world/generator";
import { veilOf } from "@/game/world/fog";
import { SIGNAL } from "@/game/world/signalIsle";

/**
 * Land prices in Tide (TIDE). The same formula fills the server's land
 * registry (public/land-registry.json, synced to the server), so the price on
 * the plot card is the price the server charges. The server has the last word.
 */
export const PRICE_PER_TILE = 40;
export const MIN_PRICE = 100;
const BIOME_PREMIUM: Partial<Record<Biome, number>> = { metropolis: 1.4, deco: 1.3, oceania: 1.2 };

export function plotPrice(world: World, plot: Plot): number {
  if (plot.worth !== undefined) return plot.worth;
  const biome = plot.district >= 0 ? world.districts[plot.district]?.biome : undefined;
  let p = PRICE_PER_TILE * plot.tiles.length;
  // Closer to First Light Tower is dearer: up to 2.5× at the centre.
  p *= 1 + 1.5 * Math.max(0, 1 - plot.distance / 150);
  if (plot.waterView && !plot.water && !plot.ground) p *= 1.25;
  if (plot.landscape === "beachfront") p *= 1.3;
  if (plot.landscape === "island") p *= 1.5;
  if (plot.landscape === "mountain") p *= 0.8;
  // Water plots are cheap: nothing can be built on water yet.
  // The land of Expo Park and Expo Hills keeps the price it was sold for.
  if (plot.water || plot.ground) p *= 0.4;
  p *= (biome && BIOME_PREMIUM[biome]) || 1;
  return Math.max(MIN_PRICE, Math.round(p / 10) * 10);
}

/**
 * One row per plot: [id, address, district name, tiles, price], and for a plot of a veiled land
 * (Terra Incognita) a sixth item: the city project that charts it. The hourly sync puts such a plot
 * on sale only once that project is done.
 */
export type RegistryRow = [number, string, string, number, number] | [number, string, string, number, number, string];

/** Key of the plots of Signal Isle in the registry: they wait until the state decides what becomes of them. */
export const NOT_FOR_SALE = "signal-land";

export function landRegistry(world: World): RegistryRow[] {
  return world.plots.map((p): RegistryRow => {
    const row: [number, string, string, number, number] = [p.id, p.address, (p.district >= 0 && world.districts[p.district]?.name) || "Open water", p.tiles.length, plotPrice(world, p)];
    const veil = veilOf(world, p.district);
    // the land of Signal Isle is not for sale, charted or not: no city project has this key
    return veil ? [...row, veil === SIGNAL ? NOT_FOR_SALE : veil] : row;
  });
}
