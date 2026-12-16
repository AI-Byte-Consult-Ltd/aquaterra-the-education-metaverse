/*
 * Garage: own vehicles, trade routes between districts and a daily race. Same backend as farms: n8n
 * "[73 PUBLIC] AquaTerra Farm" hands the actions to aquaterra_garage() (server/garage/garage.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const GARAGE_ERRORS = ["session", "not_found", "owned", "insufficient", "no_vehicle", "busy", "limit", "units", "hold", "nothing",
  "not_ready", "no_race", "entered", "treasury_empty", "action"] as const;
export type GarageError = (typeof GARAGE_ERRORS)[number] | "network";
const KNOWN = new Set<string>(GARAGE_ERRORS);

export interface VehicleType { key: string; price: number; speed: number; hold: number; races: boolean }
export interface Run { id: number; vehicle: string; good: string; units: number; from: string; to: string; premium: number;
  started: number; ends: number; done: boolean; tide: number | null }
export interface Destination { id: number; name: string; dist: number; premium: number; wanted: string[] }
export interface Garage {
  vehicles: VehicleType[];
  rules: { minHours: number; maxHours: number; premiumBase: number; premiumPer: number; premiumMax: number; wantedPct: number;
    routesPerDay: number; raceFee: number; raceBonus: number };
  race: { day: string; ends: number; pool: number; runners: { name: string; vehicle: string }[] };
  lastRace: null | { day: string; results: { place: number; name: string; vehicle: string; score: number; prize: number }[] };
  now: number;
  me: null | { name: string; free: number; here: { id: number; name: string } | null; garage: string[];
    store: { good: string; units: number; price: number }[]; destinations: Destination[]; runs: Run[]; runsToday: number;
    entry: string | null; earned: number; won: number };
  bought?: string; started?: number; hours?: number; premium?: number; delivered?: number; tide?: number; entered?: string;
}
export type GarageResult = { ok: true; data: Garage; error?: undefined } | { ok: false; data?: undefined; error: GarageError };

async function call(body: Record<string, unknown>): Promise<GarageResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Garage };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as GarageError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchGarage = (session?: string | null) => call({ action: "garage", ...(session ? { session } : {}) });
export const buyVehicle = (session: string, item: string) => call({ action: "vehiclebuy", session, item });
export const startRoute = (session: string, item: string, id: number, crop: string, units: number) => call({ action: "routego", session, item, id, crop, units });
export const finishRoutes = (session: string) => call({ action: "routedone", session });
export const enterRace = (session: string, item: string) => call({ action: "raceenter", session, item });
