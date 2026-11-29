/*
 * The Star Caravan: a merchant from another world who visits a few times a day.
 * Backend: n8n workflow "[77 PUBLIC] AquaTerra Caravan" (POST /webhook/aquaterra-caravan) hands each request
 * to the Postgres function aquaterra_caravan() (server/caravan/caravan.sql). All rules live on the server.
 */
export const CARAVAN_ENDPOINT = (import.meta.env.VITE_CARAVAN_ENDPOINT as string | undefined) || "https://n8n.aibyteconsult.com/webhook/aquaterra-caravan";

export const CARAVAN_ERRORS = ["session", "away", "good", "units", "nothing", "demand", "purse", "too_little", "not_sold", "stock", "insufficient", "action"] as const;
export type CaravanError = (typeof CARAVAN_ERRORS)[number] | "network";
const KNOWN = new Set<string>(CARAVAN_ERRORS);

export type Result<T> = { ok: true; data: T; error?: undefined } | { ok: false; data?: undefined; error: CaravanError };

export interface CaravanGood {
  key: string;
  group: string;
  source: "farm" | "industry" | "orbit";
  /** Reserve price */
  base: number;
  wanted: boolean;
  /** what he pays a unit */
  buy: number;
  /** what he asks a unit, null when he does not sell it this visit */
  sell: number | null;
  demandLeft: number;
  stockLeft: number;
}
export interface CaravanDeal {
  side: "sell" | "buy";
  good: string;
  qty: number;
  price: number;
  tide: number;
  tax: number;
  at: string;
}
export interface Caravan {
  now: number;
  here: boolean;
  visit: string | null;
  arrived: number | null;
  leaves: number | null;
  next: number;
  /** visit hours, UTC */
  slots: number[];
  laws: { taxPct: number; purse: number; minutes: number };
  goods?: CaravanGood[];
  traders?: number;
  free?: number;
  store?: Record<string, number>;
  gotThisVisit?: number;
  deals?: CaravanDeal[];
  sold?: number;
  bought?: number;
  tide?: number;
  tax?: number;
}

async function call(body: Record<string, unknown>): Promise<Result<Caravan>> {
  try {
    const res = await fetch(CARAVAN_ENDPOINT, {
      method: "POST",
      // text/plain keeps this a "simple" request: no CORS preflight.
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Caravan };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as CaravanError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchCaravan = (session?: string | null) => call({ action: "status", ...(session ? { session } : {}) });
export const sellToCaravan = (session: string, good: string, qty: number) => call({ action: "sell", session, good, qty });
export const buyFromCaravan = (session: string, good: string, qty: number) => call({ action: "buy", session, good, qty });

/** Where the caravan camps: on the tower plaza, between the Council and the Directorate (world tiles). */
export const caravanSpot = (center: number) => ({ x: center - 4.5, y: center + 4.5 });
