/**
 * Expo Hills: a green island of hills beside Expo Park, on plots of VoyageR, with sixteen monuments of its own.
 * Its tiles are land (expoLand.ts); the ground is drawn from a picture made once for each side of the map.
 * The land, the heights and everything that grows there are made once by tools/expo-hills (hillsPlan.json,
 * hillsLand.json and public/expo-hills); the monuments are drawn by hillsArt.ts, the island by hillsIsland.ts.
 */
import plan from "./hillsPlan.json";
import { HILL_ART, type HillId } from "./hillsArt";
import { MONUMENTS, PARK_MID, type MonumentId } from "./monuments";

export type { HillId } from "./hillsArt";
export const HILLS_NAME = "Expo Hills";
/** A monument of Expo Park or of Expo Hills. */
export type AnyMonument = MonumentId | HillId;

export interface Hill {
  id: HillId;
  /** Where it stands, in tiles from the middle of Expo Park, and the height of the land there in map pixels. */
  dx: number;
  dy: number;
  z: number;
  /** How much bigger it stands on the island than on its picture. */
  zoom: number;
  /** Height and half width in map pixels at scale 1, for taps and pictures. */
  height: number;
  half: number;
}

/** From the smallest price to the highest, as they were agreed (28 December 2026). */
const ORDER: HillId[] = ["redgate", "turtle", "windmill", "pillar", "aqueduct", "bridge", "pagoda", "citadel", "noongate", "columns", "fivelotus", "rose", "gardens", "greatwall", "castle", "colossus"];
export const HILLS: Hill[] = ORDER.map((id) => {
  const [dx, dy, z, zoom] = plan.monuments[id];
  return { id, dx, dy, z, zoom, height: HILL_ART[id].h, half: HILL_ART[id].half };
});
/** What a pack of the exchange buys: 11..20 stand in Expo Park (monuments.sql), 21..36 on Expo Hills (hills.sql), both lists in the order of their packs. */
export const monumentOfPack = (pack: number): AnyMonument | undefined => (pack < 21 ? MONUMENTS[pack - 11]?.id : ORDER[pack - 21]);
export const isHill = (id: string): id is HillId => (ORDER as string[]).includes(id);

/** The tiles under the island: row, first column, last column. */
const rows = new Map<number, [number, number][]>();
for (const [y, a, b] of plan.tiles) rows.set(y, [...(rows.get(y) ?? []), [a, b]]);
export const inHills = (x: number, y: number) => !!rows.get(y)?.some(([a, b]) => x >= a && x <= b);
export const HILLS_TILES: [number, number][] = plan.tiles.flatMap(([y, a, b]) => Array.from({ length: b - a + 1 }, (_, i): [number, number] => [a + i, y]));

/** The middle of the island in world tiles, for links and the camera. */
export const HILLS_MID = { x: PARK_MID.x + plan.mid[0], y: PARK_MID.y + plan.mid[1] };
export const isHills = (q: string) => ["expo hills", "экспо хиллс", "экспо хилс", "експо хилс"].includes(q.trim().toLowerCase());
