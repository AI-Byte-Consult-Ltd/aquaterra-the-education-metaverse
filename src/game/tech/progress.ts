/*
 * Homes, tools and workers through the eras. Same backend as farms: aquaterra_farm() passes
 * progress | toolup | train | homeera to aquaterra_progress() (server/tech/progress.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const PROGRESS_ERRORS = ["session", "price_changed", "insufficient", "max", "era", "no_land", "busy", "not_owner", "no_building", "building", "special", "action"] as const;
export type ProgressError = (typeof PROGRESS_ERRORS)[number] | "network";
const KNOWN = new Set<string>(PROGRESS_ERRORS);

export type Trade = "field" | "sea" | "mine" | "plant";
export interface Quote { tide: number; total: number; goods: { good: string; need: number; have: number }[] }
export interface ToolSet { realm: string; name: string; mine: number; step: number; next: (Quote & { step: number; era: number; open: boolean }) | null }
export interface TradeState { trade: Trade; grade: number; readyAt: string | null; next: { grade: number; total: number; hours: number } | null }
export interface HomeEra extends Quote { era: number; pos: number; bonus: number }
export interface HomeState { plotId: number; design: number; realm: string; pos: number; bonus: number; eras: HomeEra[] }
export interface Progress {
  rules: { tool_pct: number; train_pct: number; era_income_pct: number };
  free: number;
  tools: ToolSet[];
  trades: TradeState[];
  homes: HomeState[];
}
export type ProgressResult = { ok: true; data: Progress; error?: undefined } | { ok: false; data?: undefined; error: ProgressError };

async function call(body: Record<string, unknown>): Promise<ProgressResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (data?.ok && Array.isArray(data.tools)) return { ok: true, data: data as unknown as Progress };
    return { ok: false, error: KNOWN.has(String(data?.error)) ? (data!.error as ProgressError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

/** price: the most I agreed to pay, as shown on the button. */
export const fetchProgress = (session: string) => call({ action: "progress", session });
export const upgradeTools = (session: string, realm: string, price: number) => call({ action: "toolup", session, realm, price });
export const train = (session: string, item: Trade, price: number) => call({ action: "train", session, item, price });
export const moveHome = (session: string, plotId: number, era: number, look: number, price: number) => call({ action: "homeera", session, plotId, era, qty: look, price });
