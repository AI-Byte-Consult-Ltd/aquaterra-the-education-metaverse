/*
 * Crews: people of my homes (and the free city crew) sent to fields and companies, and crews hired for TIDE.
 * Same backend as farms: aquaterra_farm() passes crews | crew | crewhire to aquaterra_crew() (server/city/crews.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const CREW_ERRORS = ["session", "not_found", "not_owner", "no_work", "units", "shift", "people", "price_changed", "insufficient", "action"] as const;
export type CrewError = (typeof CREW_ERRORS)[number] | "network";
const KNOWN = new Set<string>(CREW_ERRORS);
export type Result<T> = { ok: true; data: T; error?: undefined } | { ok: false; data?: undefined; error: CrewError };

export interface Hire { what: "field" | "works"; tide: number; units: number; good: string }
export interface CrewPlace {
  plotId: number;
  address: string;
  kind: string;
  jobs: number;
  /** people I sent; null: free people help by themselves */
  crew: number | null;
  workers: number;
  /** 1 = full output */
  rate: number;
  freeAt: string | null;
  good: string;
  /** the whole harvest, or a day of the company, at 100% */
  full: number | null;
  ripe: boolean | null;
  /** When the field ripens; null for a company. Missing on a server older than 1.9.8. */
  readyAt?: string | null;
  /** Tide a day at 100% and the Reserve price. Missing on a server older than 1.9.8. */
  worth?: number;
  hire: Hire | null;
}
export interface CrewView {
  people: number;
  free: number;
  balance: number;
  laws: { base: number; extraPct: number; shiftHours: number; hirePct: number; hireHours: number; farmBasePct: number; worksBasePct: number };
  places: CrewPlace[];
  sites: { plotId: number; address: string; readyAt: string; tide: number | null }[];
}

async function call(body: Record<string, unknown>): Promise<Result<CrewView>> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok && Array.isArray(data.places)) return { ok: true, data: data as unknown as CrewView };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as CrewError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchCrews = (session: string) => call({ action: "crews", session });
export const sendCrew = (session: string, plotId: number, units: number) => call({ action: "crew", session, plotId, units });
/** Many crews at once, see plan.ts. */
export const sendAllCrews = (session: string, plan: string) => call({ action: "crewall", session, plan });
/** price: the most I agreed to pay, as shown on the button. */
export const hireCrew = (session: string, plotId: number, price: number) => call({ action: "crewhire", session, plotId, price });

const isFarm = (kind: string) => kind === "farm" || kind === "seafarm";
/** Output of a place with this many workers, the rule of aquaterra_crew_rates(): 1 = 100%. */
export function rateWith(p: Pick<CrewPlace, "kind" | "jobs">, laws: CrewView["laws"], workers: number) {
  if (!p.jobs) return 1;
  const base = (isFarm(p.kind) ? laws.farmBasePct : laws.worksBasePct) / 100;
  const fill = workers / p.jobs;
  return base + (1 - base) * Math.min(1, fill) + (laws.extraPct / 100) * Math.min(1, Math.max(0, fill - 1));
}
/** What one more worker adds: units of this harvest, or units a day of a company. */
export const oneMore = (p: CrewPlace, laws: CrewView["laws"], workers: number) => (p.full ?? 0) * (rateWith(p, laws, workers + 1) - rateWith(p, laws, workers));
/** The most people I can send here: a double crew, or everybody who is free (those already here count). */
export const maxCrew = (p: CrewPlace, view: CrewView) => Math.min(2 * p.jobs, view.free + (p.crew ?? 0));
