import { FARM_ENDPOINT } from "@/game/farm/api";
import { WINTER_END, WINTER_START } from "@/game/winter/season";

/** New Year Land: fixed rewards for new plots (server/landdrive/landdrive.sql), through the farm webhook. */
export interface LandStep { need: number; tide: number; decor: string | null; vehicle: string | null; find: string | null; plot: boolean }
export interface PrizePlot { id: number; address: string; district: string; price: number; near: boolean }
export interface LandDrive {
  on: boolean;
  endsAt: string;
  minPrice: number;
  prizePlotMax: number;
  steps: LandStep[];
  /** null: not signed in. `out`: an account of the team, no rewards. */
  me: null | { out: boolean; count: number; paid: number[]; paidNow: number[]; choosePlot: boolean; prizePlots: PrizePlot[] };
  gotPlot?: number;
}
const ERRORS = ["session", "over", "plot", "no_prize", "plot_limit", "taken"] as const;
export type LandDriveError = (typeof ERRORS)[number] | "network";
export type LandDriveResult = { data: LandDrive; error?: undefined } | { data?: undefined; error: LandDriveError };

async function call(body: Record<string, unknown>): Promise<LandDriveResult> {
  try {
    const res = await fetch(FARM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const d = (await res.json().catch(() => null)) as (LandDrive & { ok?: boolean; error?: string }) | null;
    if (d?.ok && Array.isArray(d.steps)) return { data: d };
    return { error: (ERRORS as readonly string[]).includes(String(d?.error)) ? (d!.error as LandDriveError) : "network" };
  } catch {
    return { error: "network" };
  }
}

export const fetchLandDrive = (session: string | null) => call({ action: "landdrive", ...(session ? { session } : {}) });
export const takePrizePlot = (session: string, plotId: number) => call({ action: "landdriveplot", session, plotId });

/** The entry in the menu: from the release until two weeks after the end, so a prize plot can still be chosen. */
export const landDriveShown = (now = Date.now()) => now >= WINTER_START && now < WINTER_END + 14 * 86400_000;
/** The next step to reach, or null when all are done. */
export const nextStep = (steps: LandStep[], count: number) => steps.find((s) => s.need > count) ?? null;
