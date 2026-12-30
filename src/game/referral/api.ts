/*
 * "Bring a neighbour" referrals. Backend: n8n "[68 PUBLIC] AquaTerra Exchange" routes ref_claim / ref_info
 * to the Postgres function aquaterra_referral() (server/funnel/gifts.sql). The server pays every reward;
 * this file only remembers who sent the link and asks.
 */
import { EXCHANGE_ENDPOINT } from "@/game/exchange/api";

export const SITE = "https://aquaterra.aibyteconsult.com";
const KEY = "aquaterra-ref";

export interface RefInfo {
  enabled: boolean;
  handle: string | null;
  inviteeTide: number;
  referrerTide: number;
  invited: number;
  rewarded: number;
  earned: number;
  max: number;
  invitedBy: string | null;
  /** The rest comes from server/funnel/gifts.sql; a creator (partner) has no rewards for playing. */
  partner?: boolean;
  bonusTide?: number;
  bonusDays?: number;
  activeTide?: number;
  activeDays?: number;
  payDays?: number;
}

type Answer<T> = { ok: true; data: T } | { ok: false; error: string };
const call = async <T,>(body: Record<string, unknown>): Promise<Answer<T>> => {
  try {
    const res = await fetch(EXCHANGE_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (data?.ok) return { ok: true, data: data as T };
    return { ok: false, error: data?.error ?? "network" };
  } catch {
    return { ok: false, error: "network" };
  }
};

export const fetchRefInfo = (session: string) => call<RefInfo>({ action: "ref_info", session });
export const claimRef = (session: string, ref: string) => call<{ tide: number; invitedBy: string }>({ action: "ref_claim", session, ref });

export const inviteLink = (handle: string) => `${SITE}/start?ref=${encodeURIComponent(handle)}`;

/** Keep ?ref=<handle> from any page until the visitor has an account (30 days). */
export const rememberRef = (search: string) => {
  const ref = new URLSearchParams(search).get("ref");
  if (!ref || !/^@?[a-zA-Z0-9_]{3,24}$/.test(ref)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ref: ref.replace(/^@/, "").toLowerCase(), at: Date.now() }));
  } catch {
    /* private mode */
  }
};

export const storedRef = (): string | null => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { ref?: string; at?: number } | null;
    if (!v?.ref || !v.at || Date.now() - v.at > 30 * 86400000) return null;
    return v.ref;
  } catch {
    return null;
  }
};

export const forgetRef = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};
