/*
 * Lantern Pier. Backend: n8n "[68 PUBLIC] AquaTerra Build" hands the actions lantern_* to aquaterra_lanterns()
 * (server/lanterns/lanterns.sql). The server decides which homes keep a lantern and who may change a ribbon.
 */
import { BUILD_ENDPOINT } from "@/game/build/api";
import { COLOR_HEX, COLORS } from "@/game/decor/api";

export const RIBBONS = COLORS;
export type Ribbon = (typeof RIBBONS)[number];
/** A home whose owner has not chosen yet has a plain linen ribbon. */
const LINEN = "#f1e6cc";
export const ribbonHex = (r: string | null | undefined) => (r && COLOR_HEX[r]) || LINEN;

export interface Lantern {
  plotId: number;
  ribbon: Ribbon | null;
  hex: string;
  /** When its home got a resident, epoch seconds. */
  since: number;
  /** Lit in the last three days. */
  fresh: boolean;
}

export type LanternError = "session" | "not_owner" | "no_home" | "colour" | "network";
const KNOWN = new Set(["session", "not_owner", "no_home", "colour"]);

export interface Lanterns { /** Every lit home of the world, oldest first. */ homes: Lantern[]; /** Ribbon of any home whose owner chose one. */ ribbons: Map<number, Ribbon> }

interface Raw { ok?: boolean; error?: string; now: number; pier: [number, Ribbon | null, number][]; homes?: [number, Ribbon | null, number][]; ribbons: [number, Ribbon][] }

const FRESH = 3 * 86400;

const call = async (body: Record<string, unknown>): Promise<{ ok: true; data: Lanterns } | { ok: false; error: LanternError }> => {
  try {
    const res = await fetch(BUILD_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const d = (await res.json().catch(() => null)) as Raw | null;
    if (!d?.ok || !Array.isArray(d.pier)) return { ok: false, error: KNOWN.has(d?.error ?? "") ? (d!.error as LanternError) : "network" };
    return {
      ok: true,
      data: {
        homes: (d.homes ?? d.pier).map(([plotId, ribbon, since]) => ({ plotId, ribbon, hex: ribbonHex(ribbon), since, fresh: d.now - since < FRESH })),
        ribbons: new Map(d.ribbons ?? []),
      },
    };
  } catch {
    return { ok: false, error: "network" };
  }
};

export const fetchLanterns = () => call({ action: "lantern_list" });
export const setRibbon = (session: string, plotId: number, colour: Ribbon) => call({ action: "lantern_ribbon", session, plotId, key: colour });
