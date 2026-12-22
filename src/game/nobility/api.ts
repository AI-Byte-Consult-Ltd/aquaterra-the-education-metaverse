/*
 * Titles and coats of arms: an honour bought for Tide, with no votes and no income. Same backend as the Commonwealth:
 * n8n "[63 PUBLIC] AquaTerra Governance" hands the actions to aquaterra_nobility() (server/nobility/nobility.sql).
 */
import { GOV_ENDPOINT } from "@/game/state/api";
import type { ArmsSpec, Rank, Tradition } from "./Arms";

const TITLE_ERRORS = ["session", "name", "rank", "price", "insufficient", "district", "taken", "arms", "action"] as const;
export type TitleError = (typeof TITLE_ERRORS)[number] | "network";
const KNOWN = new Set<string>(TITLE_ERRORS);

/** Count or Countess. Only the European names have both. */
export type Form = "m" | "f";
export interface Look { tradition: Tradition; form: Form; arms: ArmsSpec }
export interface Noble extends Look { name: string; handle: string | null; rank: Rank; district: string | null; since: string; mine: boolean }
export interface Titles {
  steps: { rank: Rank; price: number }[];
  /** There is one duke for each of them. */
  districts: number;
  nobles: Noble[];
  me: null | {
    name: string | null; free: number; paid: number; rank: Rank | null; tradition: Tradition | null; form: Form | null; arms: ArmsSpec | null;
    district: string | null; duchyTaken: boolean;
  };
}
export type TitlesResult = { ok: true; data: Titles } | { ok: false; error: TitleError };

async function call(body: Record<string, unknown>): Promise<TitlesResult> {
  try {
    // text/plain keeps this a "simple" request: no CORS preflight.
    const res = await fetch(GOV_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Titles & { ok?: boolean; error?: string }) | null;
    if (data?.ok && Array.isArray(data.nobles)) return { ok: true, data };
    return { ok: false, error: KNOWN.has(String(data?.error)) ? (data!.error as TitleError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchTitles = (session?: string | null) => call({ action: "titles", ...(session ? { session } : {}) });
/** price is what the resident saw: the server refuses if it is no longer the price. */
export const buyTitle = (session: string, rank: Rank, price: number, look: Look) => call({ action: "title_buy", session, rank, price, ...look });
export const saveArms = (session: string, look: Look) => call({ action: "title_arms", session, ...look });
