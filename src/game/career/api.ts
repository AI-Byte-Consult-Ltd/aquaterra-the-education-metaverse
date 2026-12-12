/*
 * Careers, ventures and the Daily Cipher. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the actions
 * career | venture | cipher to aquaterra_career() (server/career/career.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const CAREER_ERRORS = ["session", "not_found", "max", "rank", "locked", "insufficient", "goods", "picks", "done", "action"] as const;
export type CareerError = (typeof CAREER_ERRORS)[number] | "network";
const KNOWN = new Set<string>(CAREER_ERRORS);
export type CareerResult = { ok: true; data: Career; error?: undefined } | { ok: false; data?: undefined; error: CareerError };

export interface Rank { rank: number; key: string; renown: number; ventureMax: number; lines: number }
export interface Venture {
  plotId: number;
  address: string;
  district: string;
  kind: string;
  product: string;
  level: number;
  perDay: number;
  perDayNext: number | null;
  price: number;
  cost: { tide: number; goods: Record<string, number> } | null;
  needRank: number | null;
}
export interface Card {
  key: string;
  branch: string;
  tier: number;
  rate: number;
  needRank: number;
  max: number;
  level: number;
  cost: number | null;
  /** The card before it in its branch, while it is below prevLevel. */
  needCard?: string | null;
}
export interface Career {
  ranks: Rank[];
  rules: { boostPct: number; cipherHit: number; cipherAll: number; linesBase: number };
  kinds: { key: string; product: string }[];
  leaders: { name: string; renown: number; rank: number }[];
  cipherDay: string;
  since: string;
  capHours: number;
  cards: Card[];
  prevLevel?: number;
  me: null | { name: string; renown: number; rank: number; parts: Record<string, number>; lines: number; linesMax: number; perHour: number; bankedNow: number };
  ventures?: Venture[];
  worthPerHour?: number;
  today?: {
    quests: number;
    questsTotal: number;
    streak: { days: number; best: number; today: boolean } | null;
    cipher: { done: false; riddles: string[] } | { done: true; picks: string[]; hits: number; answer: string[] };
  };
  store?: Record<string, number>;
  free?: number;
  upgraded?: { plotId: number; level: number; tide: number };
  guessed?: { hits: number };
  invented?: { card: string; level: number; tide: number };
}

async function call(body: Record<string, unknown>): Promise<CareerResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Career };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as CareerError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchCareer = (session?: string | null) => call({ action: "career", ...(session ? { session } : {}) });
export const upgradeVenture = (session: string, plotId: number) => call({ action: "venture", session, plotId });
export const invent = (session: string, card: string) => call({ action: "invent", session, card });
export const guessCipher = (session: string, picks: string[]) => call({ action: "cipher", session, picks: picks.join(",") });

/** Where a resident stands between two ranks: 0..1, and the next rank (null at the top). */
export function rankProgress(ranks: Rank[], renown: number, rank: number) {
  const cur = ranks.find((r) => r.rank === rank) ?? ranks[0];
  const next = ranks.find((r) => r.rank === rank + 1) ?? null;
  if (!next) return { cur, next, share: 1 };
  return { cur, next, share: Math.max(0, Math.min(1, (renown - cur.renown) / (next.renown - cur.renown))) };
}

/** The last career rank seen in this browser, so the map can dress the avatar at once. */
const RANK_KEY = "aquaterra-career-rank";
export function readCachedRank(): number {
  try {
    const v = Number(localStorage.getItem(RANK_KEY));
    return Number.isFinite(v) && v > 0 && v <= 25 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}
export function writeCachedRank(rank: number) {
  try {
    localStorage.setItem(RANK_KEY, String(rank));
  } catch {
    /* private mode */
  }
}
