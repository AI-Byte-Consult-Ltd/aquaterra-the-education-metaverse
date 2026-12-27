/*
 * Storm Watch: a city-wide co-op event. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the
 * actions to aquaterra_storm() (server/storm/storm.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const STORM_ERRORS = ["session", "not_found", "insufficient", "units", "nothing", "shift_done", "treasury_empty", "action"] as const;
export type StormError = (typeof STORM_ERRORS)[number] | "network";
const KNOWN = new Set<string>(STORM_ERRORS);

export interface Storm {
  storm: { id: number; name: string; district: string; districtId: number; starts: number; ends: number; target: number; points: number;
    helpers: number; top: { name: string; points: number }[] };
  rules: { days: number; shiftPoints: number; shiftTide: number; rewardPct: number; top: number[];
    /** Damage rules, from 2026-12-26. */
    safePoints?: number; dinnerPoints?: number; lossMin?: number; lossMax?: number; damage?: boolean };
  past: { id: number; name: string; district: string; target: number; points: number; reached: boolean; paid: number }[];
  weathered: number;
  now: number;
  me: null | { name: string; free: number; points: number; given: number; shifts: number; shiftDone: boolean;
    store: { good: string; units: number; price: number }[];
    last: null | { name: string; points: number; place: number; tide: number; reached: boolean }; earned: number;
    /** Protected from this storm; plots of mine in its path; houses hit by earlier storms. */
    safe?: boolean; atRisk?: number; repairs?: { plotId: number; address: string; tide: number; tools: number; haveTools: number; storm: string }[];
    /** Storms with enough points, for the title; an own dish on the own table today. */
    defended?: number; dined?: boolean };
  added?: number;
  repaired?: number;
}
export type StormResult = { ok: true; data: Storm; error?: undefined } | { ok: false; data?: undefined; error: StormError };

async function call(body: Record<string, unknown>): Promise<StormResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Storm };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as StormError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchStorm = (session?: string | null) => call({ action: "storm", ...(session ? { session } : {}) });
export const stormShift = (session: string) => call({ action: "stormshift", session });
export const stormGive = (session: string, crop: string, units: number) => call({ action: "stormgive", session, crop, units });
export const stormRepair = (session: string, plotId: number) => call({ action: "stormrepair", session, plotId });
export const stormFund = (session: string, units: number) => call({ action: "stormfund", session, units });
