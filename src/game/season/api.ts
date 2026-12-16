/*
 * Seasons and the Season Pass: missions counted from what residents really do, a daily check-in, 20 levels
 * with free rewards and Gold Pass rewards. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands
 * season | checkin | seasonclaim | seasonpass to aquaterra_season() (server/season/season.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const SEASON_ERRORS = ["session", "done", "owned", "insufficient", "nothing", "busy", "treasury_empty", "action"] as const;
export type SeasonError = (typeof SEASON_ERRORS)[number] | "network";
const KNOWN = new Set<string>(SEASON_ERRORS);

export interface Reward { tide: number; find: "rare" | "relic" | null }
export interface Season {
  season: { n: number; key: string; startsAt: string; endsAt: string };
  rules: { xpPerLevel: number; maxLevel: number; checkinXp: number; passPrice: number };
  missions: { key: string; target: number; xp: number }[];
  levels: { level: number; free: Reward; gold: Reward }[];
  leaders: { name: string; xp: number; gold: boolean }[];
  me: {
    xp: number;
    level: number;
    counts: Record<string, number>;
    gold: boolean;
    checkedIn: boolean;
    checkins: number;
    claimed: [number, "free" | "gold"][];
    free: number;
  } | null;
  checkin?: number;
  pass?: boolean;
  claimed?: { rewards: number; tide: number; finds: string[] };
}
export type SeasonResult = { ok: true; data: Season; error?: undefined } | { ok: false; data?: undefined; error: SeasonError };

async function call(body: Record<string, unknown>): Promise<SeasonResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Season };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as SeasonError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchSeason = (session?: string | null) => call({ action: "season", ...(session ? { session } : {}) });
export const checkIn = (session: string) => call({ action: "checkin", session });
export const buyPass = (session: string) => call({ action: "seasonpass", session });
export const claimRewards = (session: string) => call({ action: "seasonclaim", session });

/** Rewards reached but not claimed yet. */
export const unclaimed = (d: Season) => {
  if (!d.me) return 0;
  const got = new Set(d.me.claimed.map(([l, t]) => `${l}:${t}`));
  let n = 0;
  for (let l = 1; l <= d.me.level; l++) {
    if (!got.has(`${l}:free`)) n++;
    if (d.me.gold && !got.has(`${l}:gold`)) n++;
  }
  return n;
};
