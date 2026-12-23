/*
 * Resident+, a small monthly subscription. Backend: n8n "[79 PUBLIC] AquaTerra Plus" (server/plus/plus.sql).
 * In the Android app Google Play sells and renews it; on the website it is pack 10 of the exchange, 30 days by card.
 */
import type { NameColor } from "./colors";

export const PLUS_ENDPOINT = (import.meta.env.VITE_PLUS_ENDPOINT as string | undefined) || "https://n8n.aibyteconsult.com/webhook/aquaterra-plus";
export const PLUS_PACK = 10;
export const PLUS_SKU = "resident_plus";

export interface Plus {
  /** On sale at all. */
  enabled: boolean;
  eurCents: number;
  /** More units in the storehouse. */
  units: number;
  active: boolean;
  /** End of what is paid; may be in the past. */
  until: string | null;
  /** Google Play renews it by itself. */
  auto: boolean;
  /** This resident can buy it now. */
  open: boolean;
  color: NameColor | null;
  /** Decorations received so far. */
  got: string[];
  /** Decorations of the coming months, this month first. */
  months: { month: number; item: string }[];
}

export type PlusError = "session" | "token" | "pending" | "network";
export type PlusResult = { ok: true; plus: Plus } | { ok: false; error: PlusError };

const KNOWN = new Set<string>(["session", "token", "pending"]);

async function call(body: Record<string, unknown>): Promise<PlusResult> {
  try {
    const res = await fetch(PLUS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (data?.ok && data.plus) return { ok: true, plus: data.plus };
    return { ok: false, error: KNOWN.has(data?.error) ? data.error : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchPlus = (session: string | null) => call({ action: "plus", ...(session ? { session } : {}) });
export const setNameColor = (session: string, color: NameColor | "none") => call({ action: "plus_color", session, color });
/** Hands a Google Play purchase token to the server, which asks Google about it and acknowledges it. */
export const claimPlus = (session: string, token: string) => call({ action: "plus_claim", session, token });
