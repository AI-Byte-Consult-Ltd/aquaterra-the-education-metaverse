/*
 * Offices and district bonds. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the actions to
 * aquaterra_bonds() (server/bonds/bonds.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const BOND_ERRORS = ["session", "not_found", "term", "units", "limit", "insufficient", "not_ready", "owned", "full", "treasury_empty", "action"] as const;
export type BondError = (typeof BOND_ERRORS)[number] | "network";
const KNOWN = new Set<string>(BOND_ERRORS);

export interface BondDistrict { id: number; name: string; bonds: number; offices: number; owners: string[] }
export interface Bond { id: number; district: string; amount: number; days: number; rate: number; coupon: number; bought: number; matures: number; redeemed: boolean }
export interface Office { districtId: number; district: string; rate: number; pending: number; earned: number }
export interface Bonds {
  rules: { unit: number; maxOutstanding: number; terms: { days: number; rate: number }[]; officePrice: number; seats: number; officeBase: number;
    officeBondPct: number; officeMax: number; networkPct: number; networkMax: number; capDays: number };
  districts: BondDistrict[];
  totalBonds: number;
  now: number;
  me: null | { name: string; free: number; outstanding: number; bonds: Bond[]; offices: Office[]; coupons: number; officeEarned: number };
  bought?: number; redeemed?: number; tide?: number; opened?: number; collected?: number;
}
export type BondResult = { ok: true; data: Bonds; error?: undefined } | { ok: false; data?: undefined; error: BondError };

async function call(body: Record<string, unknown>): Promise<BondResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Bonds };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as BondError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchBonds = (session?: string | null) => call({ action: "bonds", ...(session ? { session } : {}) });
export const buyBond = (session: string, id: number, units: number, qty: number) => call({ action: "bondbuy", session, id, units, qty });
export const redeemBonds = (session: string) => call({ action: "bondredeem", session });
export const openOffice = (session: string, id: number) => call({ action: "officeopen", session, id });
export const collectOffices = (session: string) => call({ action: "officecollect", session });
