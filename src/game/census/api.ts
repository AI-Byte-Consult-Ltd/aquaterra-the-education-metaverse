/*
 * Census and district rating: every district ranked by city residents and jobs; a census every week pays the
 * landowners of the first district and of the one that climbed most. Same backend as farms: n8n
 * "[73 PUBLIC] AquaTerra Farm" hands census to aquaterra_census() (server/census/census.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export interface DistrictRow {
  name: string;
  rank: number;
  score: number;
  people: number;
  jobs: number;
  owners: number;
  plots: number;
  total: number;
  level: number;
  was: number | null;
  mine: number;
}
export interface Census {
  taken: number | null;
  census: { n: number; at: string; nextAt: string; prizeTop: number; prizeRising: number };
  districts: DistrictRow[];
  awards: { kind: "top" | "rising"; district: string; tide: number; owners: number }[];
  me: { won: number; last: number } | null;
}
export type CensusResult = { ok: true; data: Census } | { ok: false; error: "network" | "action" };

export async function fetchCensus(session?: string | null): Promise<CensusResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ action: "census", ...(session ? { session } : {}) }),
    });
    const data = (await res.json().catch(() => null)) as (Census & { ok?: boolean }) | null;
    if (!data || !data.ok) return { ok: false, error: "network" };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "network" };
  }
}
