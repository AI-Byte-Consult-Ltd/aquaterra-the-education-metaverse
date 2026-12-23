import { FARM_ENDPOINT } from "@/game/farm/api";

export interface AwayHome { plotId: number; owner: string; kind: "cottage" | "tower"; level: number; district: string }
export interface AwayVote { title: string; passed: boolean; yes: number; no: number }
export interface AwayPrice { good: string; was: number; now: number }

/** What changed around a resident since their last visit (server/away/away.sql). */
export interface Away {
  /** Hours since the last visit. */
  hours: number;
  /** Homes that rose in the district of the resident, the nearest first, and how many more there are. */
  homes: AwayHome[];
  moreHomes: number;
  votes: AwayVote[];
  /** The biggest changes of harvest prices, percent apart from the last visit. */
  prices: AwayPrice[];
  /** Own fields that became ripe. */
  ready: number;
}

export const awayWorthShowing = (a: Away) => a.homes.length + a.votes.length + a.prices.length + a.ready > 0;

export async function fetchAway(session: string): Promise<Away | null> {
  try {
    const res = await fetch(FARM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ action: "away", session }),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; away?: Away | null } | null;
    return data?.ok ? data.away ?? null : null;
  } catch {
    return null;
  }
}
