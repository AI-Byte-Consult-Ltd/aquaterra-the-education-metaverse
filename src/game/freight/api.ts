/*
 * City Freight: bulk contracts between districts by train, ferry and truck. Same backend as farms: n8n
 * "[73 PUBLIC] AquaTerra Farm" hands the actions to aquaterra_freight() (server/freight/freight.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const FREIGHT_ERRORS = ["session", "not_found", "mode", "origin", "limit", "units", "too_big", "full", "insufficient", "nothing",
  "not_ready", "treasury_empty", "action"] as const;
export type FreightError = (typeof FREIGHT_ERRORS)[number] | "network";
const KNOWN = new Set<string>(FREIGHT_ERRORS);

export interface FreightMode { key: string; hub: string | null; speed: number; ratePct: number; maxUnits: number }
export interface Contract { id: number; district: string; districtId: number; good: string; units: number; filled: number; bonus: number;
  price: number; station: boolean; port: boolean }
export interface Origin { id: number; name: string; station: boolean; port: boolean; routes: Record<string, { dist: number; modes: string[] }> | null }
export interface Shipment { id: number; mode: string; good: string; units: number; from: string; to: string; bonus: number; fee: number;
  value: number; started: number; ends: number; done: boolean; tide: number | null }
export interface Freight {
  modes: FreightMode[];
  rules: { minHours: number; maxHours: number; hubSharePct: number; perDay: number };
  contracts: Contract[];
  ends: number;
  moved: number;
  now: number;
  me: null | { free: number; origins: Origin[]; store: { good: string; units: number }[]; shipments: Shipment[]; today: number; earned: number };
  sent?: number; hours?: number; fee?: number; delivered?: number; tide?: number;
}
export type FreightResult = { ok: true; data: Freight; error?: undefined } | { ok: false; data?: undefined; error: FreightError };

async function call(body: Record<string, unknown>): Promise<FreightResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Freight };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as FreightError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchFreight = (session?: string | null) => call({ action: "freight", ...(session ? { session } : {}) });
/** plotId carries the id of the origin district (the validator passes it as a number). */
export const sendFreight = (session: string, id: number, item: string, from: number, units: number) =>
  call({ action: "freightsend", session, id, item, plotId: from, units });
export const unloadFreight = (session: string) => call({ action: "freightdone", session });

/** Fee estimate, same formula as aquaterra_freight_fee(). */
export const freightFee = (ratePct: number, value: number, dist: number) => Math.max(1, Math.ceil(((value * ratePct) / 100) * dist / 100));
