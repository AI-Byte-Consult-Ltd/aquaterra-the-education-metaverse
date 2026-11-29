/*
 * City technology tree. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the actions
 * tech | techgive to aquaterra_tech() (server/tech/tech.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const TECH_ERRORS = ["session", "era", "nothing", "full", "insufficient", "good", "action"] as const;
export type TechError = (typeof TECH_ERRORS)[number] | "network";
const KNOWN = new Set<string>(TECH_ERRORS);
export type Result<T> = { ok: true; data: T; error?: undefined } | { ok: false; data?: undefined; error: TechError };

export interface EraState {
  era: 1 | 2 | 3 | 4 | 5;
  key: string;
  tideGoal: number;
  tideIn: number;
  goods: Record<string, { goal: number; in: number }>;
  hours: number;
  fundedAt: string | null;
  doneAt: string | null;
  done: boolean;
  patrons: { name: string; tide: number; value: number }[];
  mine: { tide: number; units: number } | null;
}
export interface TechTree {
  eras: EraState[];
  current: number | null;
  store: Record<string, number> | null;
  free: number | null;
  gave?: { tide: number; good: string | null; qty: number };
}

async function call(body: Record<string, unknown>): Promise<Result<TechTree>> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as TechTree };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as TechError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchTech = (session?: string | null) => call({ action: "tech", ...(session ? { session } : {}) });
export const giveTide = (session: string, era: number, units: number) => call({ action: "techgive", session, era, units });
export const giveGood = (session: string, era: number, crop: string, qty: number) => call({ action: "techgive", session, era, crop, qty });

/** Share of an era's goal met, 0..1, counting every good at the same weight as its share of TIDE. */
export function eraProgress(e: EraState) {
  const parts = [e.tideGoal > 0 ? Math.min(1, e.tideIn / e.tideGoal) : 1, ...Object.values(e.goods).map((g) => (g.goal > 0 ? Math.min(1, g.in / g.goal) : 1))];
  return parts.reduce((s, x) => s + x, 0) / parts.length;
}

/** Eras open now, for the build window. Eras 1 and 2 stood in the world from the founding. */
export const openEras = (t: TechTree | null): Set<number> => new Set(t ? t.eras.filter((e) => e.done).map((e) => e.era) : [1, 2]);
