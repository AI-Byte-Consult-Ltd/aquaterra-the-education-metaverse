/*
 * Building levels and district levels that pay. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm"
 * hands the actions to aquaterra_estates() (server/levels/levels.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const ESTATE_ERRORS = ["session", "not_owner", "no_building", "building", "max_level", "insufficient", "treasury_empty", "action"] as const;
export type EstateError = (typeof ESTATE_ERRORS)[number] | "network";
const KNOWN = new Set<string>(ESTATE_ERRORS);

export interface Estate { plotId: number; address: string; district: string; kind: string; height: number; floors: number; ready: boolean;
  base: number; level: number; districtLevel: number; districtBonus: number; perDay: number; pending: number;
  nextPrice: number | null; nextMaterials: number | null }
export interface Estates {
  rules: { maxLevel: number; levelPct: number; townPct: number; cityPct: number; metropolisPct: number; depot: number | null };
  districts: { name: string; score: number; level: number; bonus: number }[];
  me: null | { materials: number; buildings: Estate[] };
  upgraded?: number; level?: number; paid?: number;
}
export type EstateResult = { ok: true; data: Estates; error?: undefined } | { ok: false; data?: undefined; error: EstateError };

async function call(body: Record<string, unknown>): Promise<EstateResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Estates };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as EstateError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchEstates = (session?: string | null) => call({ action: "estates", ...(session ? { session } : {}) });
export const upgradeEstate = (session: string, plotId: number) => call({ action: "estateup", session, plotId });
