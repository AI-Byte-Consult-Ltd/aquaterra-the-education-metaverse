/*
 * Sea & Finds: fishing boats, collectible Finds in sets, plot collections. Same backend as farms: n8n
 * "[73 PUBLIC] AquaTerra Farm" hands sea | boatbuy | fish | haul | comb | bankset | findsell | collect to
 * aquaterra_sea() (server/sea/sea.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const SEA_ERRORS = [
  "session", "not_found", "owned", "insufficient", "no_boat", "boat_small", "at_sea", "not_ready", "limit", "done",
  "incomplete", "qty", "nothing", "treasury_empty", "action",
] as const;
export type SeaError = (typeof SEA_ERRORS)[number] | "network";
const KNOWN = new Set<string>(SEA_ERRORS);

export interface Boat { key: string; price: number; catchMult: number; findBonus: number; tier: number }
export interface Ground { key: string; hours: number; fuel: number; minTier: number; catch: Record<string, number>; findPct: number; sets: string[] }
export interface FindSet { key: string; reward: number; finds: { key: string; rarity: 1 | 2 | 3 | 4 }[] }
export interface Collection { key: string; kind: "district" | "water" | "coastal" | "isles" | "districts"; need: number; bonusPct: number }
export interface Trip { id: number; boat: string; ground: string; started: number; ends: number }
export interface SeaMe {
  name: string;
  free: number;
  pier: boolean;
  boats: string[];
  trips: Trip[];
  haulsToday: number;
  combed: boolean;
  items: Record<string, number>;
  seen: string[];
  banked: Record<string, number>;
  store: Record<string, number>;
  collections: Record<string, number>;
  progress: { district: number; bestDistrict: string | null; water: number; coastal: number; isles: number; districts: number };
  bonusPlots: number;
  pending: number;
  log: { kind: string; what: string | null; units: number; tide: number; at: number }[];
}
export interface Sea {
  boats: Boat[];
  grounds: Ground[];
  sets: FindSet[];
  museum: Record<string, number>;
  collections: Collection[];
  rules: { pierPct: number; combPct: number; capDays: number; tripsPerDay: number };
  leaders: { name: string; sets: number; finds: number }[];
  now: number;
  me: SeaMe | null;
  bought?: string;
  sailed?: { boat: string; ground: string; ends: number };
  hauled?: { catch: Record<string, number>; find: string | null };
  combed?: { find: string | null };
  banked?: { set: string; tide: number; times: number };
  sold?: { find: string; qty: number; tide: number };
  collected?: number;
}
export type SeaResult = { ok: true; data: Sea; error?: undefined } | { ok: false; data?: undefined; error: SeaError };

async function call(body: Record<string, unknown>): Promise<SeaResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Sea };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as SeaError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

const s = (session?: string | null) => (session ? { session } : {});
export const fetchSea = (session?: string | null) => call({ action: "sea", ...s(session) });
export const buyBoat = (session: string, boat: string) => call({ action: "boatbuy", session, boat });
export const sail = (session: string, boat: string, ground: string) => call({ action: "fish", session, boat, ground });
export const haul = (session: string, boat: string) => call({ action: "haul", session, boat });
export const comb = (session: string) => call({ action: "comb", session });
export const bankSet = (session: string, set: string) => call({ action: "bankset", session, set });
export const sellFind = (session: string, find: string, qty = 1) => call({ action: "findsell", session, find, qty });
export const collectBonus = (session: string) => call({ action: "collect", session });

/** Which boat (by tier) may go to a ground. */
export const canGo = (boats: Boat[], boat: string, g: Ground) => (boats.find((b) => b.key === boat)?.tier ?? 0) >= g.minTier;

/** How many of a set's finds a resident holds now (at least one of each counts). */
export const setProgress = (set: FindSet, items: Record<string, number>) => set.finds.filter((f) => (items[f.key] ?? 0) > 0).length;
