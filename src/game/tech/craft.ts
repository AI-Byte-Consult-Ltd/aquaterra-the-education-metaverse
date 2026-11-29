/*
 * Workshop: crafting by recipes and automatic lines on plots. Same backend as farms:
 * n8n "[73 PUBLIC] AquaTerra Farm" hands crafts | craft | autoline to aquaterra_craft() (server/tech/craft.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const CRAFT_ERRORS = ["session", "recipe", "era", "unknown", "qty", "insufficient", "not_owner", "too_many", "action"] as const;
export type CraftError = (typeof CRAFT_ERRORS)[number] | "network";
const KNOWN = new Set<string>(CRAFT_ERRORS);
export type CraftResult = { ok: true; data: Workshop } | { ok: false; error: CraftError };

export interface Recipe {
  key: string;
  era: number;
  eraOpen: boolean;
  known: boolean;
  inputs: Record<string, number> | null;
  count: number;
  hint: string;
  price: number;
  max: number;
  makers: number;
}
export interface Workshop {
  recipes: Recipe[];
  lines: { plotId: number; recipe: string; address: string; since: string; made: number }[] | null;
  plots: { plotId: number; address: string }[] | null;
  store: Record<string, number> | null;
  rules: { rate: number; capHours: number; fee: number; max: number };
  discovered?: string[];
  auto?: Record<string, number>;
  made?: { recipe: string; qty: number };
}

async function call(body: Record<string, unknown>): Promise<CraftResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Workshop };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as CraftError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchWorkshop = (session?: string | null) => call({ action: "crafts", ...(session ? { session } : {}) });
export const craft = (session: string, recipe: string, qty: number) => call({ action: "craft", session, crop: recipe, qty });
export const setLine = (session: string, plotId: number, recipe: string) => call({ action: "autoline", session, plotId, crop: recipe });
