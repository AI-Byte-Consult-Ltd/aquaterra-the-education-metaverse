import { FARM_ENDPOINT } from "@/game/farm/api";
import type { Find } from "./sprites";

export const DISHES = [
  "foresttea", "mushroomsalad", "forestsoup", "pancakes", "nutbread", "berrypie",
  "nutcookies", "mushroomrice", "berryjam", "sweetnuts", "foreststew", "berrycake",
] as const;
export type Dish = (typeof DISHES)[number];

export interface Recipe {
  key: Dish;
  finds: Partial<Record<Find, number>>;
  /** Harvest from the own storehouse: crop, units. */
  crops: Record<string, number>;
  /** Cooked at least once: it stands in the cookbook. */
  done: boolean;
  /** Harvest bonus of the food in percent, hours of company work, TIDE of the Reserve (from 2026-12-26). */
  pct?: number;
  hours?: number;
  tide?: number;
}

/** The forest and the kitchen of a resident (server/forage/forage.sql). */
export interface Forage {
  day: string;
  finds: { slot: number; kind: Find; taken: boolean }[];
  bag: Record<Find, number>;
  recipes: Recipe[];
  barn: Record<string, number>;
  /** Cooked, not served yet. */
  ready: { id: number; dish: Dish }[];
  /** Served in the last seven days; `from` is the neighbour who brought it. */
  table: { id: number; dish: Dish; from: string | null; used?: "field" | "company" | null; canFeed?: boolean; mastery?: number }[];
  /** Nearest neighbours who had no plate from me today. */
  neighbours: { plotId: number; name: string; address: string }[];
  garden: boolean;
  /** Ten dishes cooked are one point, ten points at most: food for workers is that many percent stronger. */
  mastery?: number;
  cookedTotal?: number;
  /** Fields and companies a meal would reach now. */
  fields?: number;
  companies?: number;
  /** Dinner at home: points it adds to the storm shift of today, and whether it was served already. */
  dinner?: { done: boolean; points: number };
}

export type ForageError = "session" | "nothing" | "taken" | "neighbour" | "nobody" | "network";
export type ForageResult = { ok: true; data: Forage & { cooked?: number; garden?: boolean; given?: number; to?: string; paid?: number; fed?: number; stormPoints?: number } } | { ok: false; error: ForageError };

const KNOWN = new Set<string>(["session", "nothing", "taken", "neighbour", "nobody"]);

async function call(session: string, body: Record<string, unknown>): Promise<ForageResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ ...body, session }),
    });
    const data = await res.json().catch(() => null);
    if (data?.ok) return { ok: true, data };
    return { ok: false, error: KNOWN.has(data?.error) ? data.error : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchForage = (session: string) => call(session, { action: "forage" });
export const gatherFind = (session: string, slot: number) => call(session, { action: "gather", id: slot });
export const cookDish = (session: string, dish: Dish) => call(session, { action: "cook", item: dish });
export const keepDish = (session: string, id: number) => call(session, { action: "dishkeep", id });
export const giveDish = (session: string, id: number, plotId: number) => call(session, { action: "dishgive", id, plotId });
export const sellDish = (session: string, id: number) => call(session, { action: "dishsell", id });
export const feedWorkers = (session: string, id: number, works: "fields" | "companies") => call(session, { action: "dishfeed", id, works });
