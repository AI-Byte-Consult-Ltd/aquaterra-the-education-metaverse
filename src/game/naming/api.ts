/*
 * Name Auction: bid for the right to give a street, an island or a port its honorary name. Same backend as
 * farms: n8n "[73 PUBLIC] AquaTerra Farm" hands the actions to aquaterra_naming() (server/naming/naming.sql).
 */
import { useEffect, useState } from "react";
import { FARM_ENDPOINT } from "@/game/farm/api";

export const NAMING_ERRORS = ["session", "not_found", "closed", "low", "limit", "insufficient", "name", "named", "taken", "forbidden", "action"] as const;
export type NamingError = (typeof NAMING_ERRORS)[number] | "network";
const KNOWN = new Set<string>(NAMING_ERRORS);

export type LotKind = "street" | "island" | "port";
export interface Lot {
  id: number; round: number; kind: LotKind; label: string; district: string | null; plot: number | null;
  reserve: number; top: number | null; leader: string | null; mine: boolean; bids: number; min: number; ends: number; open: boolean;
  winner: string | null; won: boolean; price: number | null; name: string | null;
  history: { by: string; amount: number; at: number }[];
}
export interface Naming {
  rules: { hours: number; step: number; snipe: number; maxLead: number; reserve: Record<LotKind, number> };
  open: Lot[];
  hall: Lot[];
  raised: number;
  now: number;
  me: null | { name: string; free: number; held: number; admin: boolean; toName: Lot[] };
  bid?: number; named?: string; cleared?: number;
}
export type NamingResult = { ok: true; data: Naming; error?: undefined } | { ok: false; data?: undefined; error: NamingError };

async function call(body: Record<string, unknown>): Promise<NamingResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Naming };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as NamingError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchNaming = (session?: string | null) => call({ action: "naming", ...(session ? { session } : {}) });
export const placeBid = (session: string, id: number, units: number) => call({ action: "namingbid", session, id, units });
export const setHonorName = (session: string, id: number, name: string) => call({ action: "namingset", session, id, name });
export const clearHonorName = (session: string, id: number) => call({ action: "namingclear", session, id });

// ---- honorary names for the plot card: loaded once per visit ----
let names: Promise<Lot[]> | null = null;
const loadNames = () => (names ??= fetchNaming().then((r) => (r.ok ? r.data.hall.filter((l) => l.name) : [])));

/** The honorary name of the street of this address, or of this island plot. */
export function useHonorName(plotId: number, address: string): Lot | null {
  const [lot, setLot] = useState<Lot | null>(null);
  useEffect(() => {
    let live = true;
    const street = /^\d+ (.+)$/.exec(address)?.[1];
    void loadNames().then((all) => {
      if (!live) return;
      setLot(all.find((l) => (l.kind === "street" && l.label === street) || (l.kind === "island" && l.plot === plotId)) ?? null);
    });
    return () => { live = false; };
  }, [plotId, address]);
  return lot;
}
