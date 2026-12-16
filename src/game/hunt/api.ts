/*
 * NICS Treasure Hunt: NICS hides a treasure on a land plot of one district; residents buy tickets (TIDE to the
 * prize pool), travel there and dig. Each dig says hot / warm / cool / cold and points the way. Same backend as
 * farms: n8n "[73 PUBLIC] AquaTerra Farm" hands hunt | huntticket | dig to aquaterra_hunt() (server/hunt/hunt.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const HUNT_ERRORS = ["session", "closed", "limit", "insufficient", "not_found", "away", "no_digs", "dug", "busy", "treasury_empty", "action"] as const;
export type HuntError = (typeof HUNT_ERRORS)[number] | "network";
const KNOWN = new Set<string>(HUNT_ERRORS);

export type Heat = "found" | "hot" | "warm" | "cool" | "cold";
export type Dir = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw" | "";
export interface Dig { plot: number; heat: Heat; dir: Dir }
export interface HuntInfo {
  id: number;
  open: boolean;
  districtId: number;
  district: string;
  startedAt: string;
  endsAt: string;
  closedAt: string | null;
  nextAt: string | null;
  pool: number;
  prize: number | null;
  hunters: number;
  digs: number;
  treasure: number | null;
  winner: string | null;
  find: string | null;
  /** [plot id, x, y] of every land plot of the district */
  plots: [number, number, number][];
  /** plots anybody dug */
  dug: number[];
}
export interface HuntMe {
  tickets: number;
  digsLeft: number;
  here: boolean;
  districtId: number | null;
  district: string | null;
  free: number;
  digs: Dig[];
  wins: number;
}
export interface Hunt {
  rules: { ticket: number; digs: number; maxTickets: number; base: number; hours: number };
  hunt: HuntInfo | null;
  me: HuntMe | null;
  winners: { name: string; district: string; prize: number; find: string | null; at: string }[];
  ticket?: boolean;
  dig?: Dig & { prize: number | null; find: string | null };
}
export type HuntResult = { ok: true; data: Hunt; error?: undefined } | { ok: false; data?: undefined; error: HuntError };

async function call(body: Record<string, unknown>): Promise<HuntResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Hunt };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as HuntError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchHunt = (session?: string | null) => call({ action: "hunt", ...(session ? { session } : {}) });
export const buyTicket = (session: string) => call({ action: "huntticket", session });
export const digAt = (session: string, plotId: number) => call({ action: "dig", session, plotId });

/** Arrow rotation in degrees (0 = up = north) for a compass direction. */
export const DIR_DEG: Record<Exclude<Dir, "">, number> = { n: 0, ne: 45, e: 90, se: 135, s: 180, sw: 225, w: 270, nw: 315 };
