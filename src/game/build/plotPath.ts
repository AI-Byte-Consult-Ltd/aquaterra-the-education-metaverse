/**
 * Plots of the continents that are not on the main map: Rainbowland (id 1000000 + token of the LAND) and Prism Hills
 * (3000000 + token). server/rainbowland gives them these ids; each continent has a page of its own.
 */
const RAINBOW = 1_000_000;
const RAINBOW_END = 2_000_000;
const PRISM = 3_000_000;

export const isRainbowPlot = (id: number) => id >= RAINBOW && id < RAINBOW_END;
export const isPrismPlot = (id: number) => id >= PRISM;
/** Is this plot on a continent of its own, not on /world? */
export const isAbroad = (id: number) => isRainbowPlot(id) || isPrismPlot(id);

/** The page where a plot is seen: the main map, or the map of its own continent. `open` opens its window on the main map. */
export function plotPath(plot: { id: number; address: string }, open = false): string {
  if (isRainbowPlot(plot.id)) return `/rainbowland?token=${plot.id - RAINBOW}`;
  if (isPrismPlot(plot.id)) return `/prism-hills?token=${plot.id - PRISM}`;
  return `/world?at=${encodeURIComponent(plot.address)}${open ? "&open=1" : ""}`;
}

/** My plots in the order of every list: by district, then by address. */
export const byPlace = (a: { district: string; address: string }, b: { district: string; address: string }) =>
  a.district.localeCompare(b.district) || a.address.localeCompare(b.address, "en", { numeric: true });
