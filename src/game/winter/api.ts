import { FARM_ENDPOINT } from "@/game/farm/api";
import { setServerWinter } from "./season";

/** server/winter/winter.sql, through the farm webhook. */
export interface WinterInfo {
  on: boolean;
  gift: number;
  /** null: not signed in */
  claimed: boolean | null;
  paid?: number;
}
export type WinterError = "session" | "claimed" | "over" | "treasury_empty" | "network";
const ERRORS = new Set<string>(["session", "claimed", "over", "treasury_empty"]);

async function call(body: Record<string, unknown>): Promise<{ data: WinterInfo } | { error: WinterError }> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const d = (await res.json().catch(() => null)) as (WinterInfo & { ok?: boolean; error?: string }) | null;
    if (d?.ok && typeof d.on === "boolean") {
      setServerWinter(d.on);
      return { data: d };
    }
    return { error: ERRORS.has(String(d?.error)) ? (d!.error as WinterError) : "network" };
  } catch {
    return { error: "network" };
  }
}

export const fetchWinter = (session: string | null) => call({ action: "winter", ...(session ? { session } : {}) });
export const claimWinterGift = (session: string) => call({ action: "wintergift", session });
