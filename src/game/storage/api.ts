/*
 * Storehouse rent and warehouses. Same backend as farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the actions
 * to aquaterra_storage() (server/storage/storage.sql). Rent is settled on any farm call of the resident.
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export type StorageError = "session" | "limit" | "insufficient" | "action" | "network";
const KNOWN = new Set<string>(["session", "limit", "insufficient", "action"]);

export interface Storage {
  rules: { free: number; feePer1000: number; warehouseUnits: number; warehousePrice: number; warehouseMax: number };
  me: null | { used: number; space: number; rent: number; warehouses: number; paidTide: number; paidGoods: number; nextPrice: number;
    goods: { good: string; units: number; price: number }[] };
  built?: number;
}
export type StorageResult = { ok: true; data: Storage; error?: undefined } | { ok: false; data?: undefined; error: StorageError };

async function call(body: Record<string, unknown>): Promise<StorageResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Storage };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as StorageError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchStorage = (session?: string | null) => call({ action: "storage", ...(session ? { session } : {}) });
export const buyWarehouse = (session: string) => call({ action: "warehousebuy", session });
