/*
 * First steps with NICS: district, plot, first field, house, first income, boat. The server (server/onboard/onboard.sql,
 * same webhook as farms) checks each step from the real tables and pays its bonus once from the Reserve.
 */
import { FARM_ENDPOINT } from "@/game/farm/api";
import type { GoalKey } from "./goals";

export type StepKey = "district" | "plot" | "field" | "house" | "income" | "boat";
export const STEP_KEYS: StepKey[] = ["district", "plot", "field", "house", "income", "boat"];
export interface FirstStep { step: StepKey; amount: number; done: boolean; paid: boolean }
export interface FirstSteps { steps: FirstStep[]; paidNow: { step: StepKey; amount: number }[]; total: number; finished: boolean }

/** Which first step a NICS goal moves forward (the goal card shows its bonus). */
export const STEP_OF_GOAL: Partial<Record<GoalKey, StepKey>> = { settle: "district", plot: "plot", farm: "field", house: "house", income: "income", boat: "boat" };

export async function syncFirstSteps(session: string): Promise<FirstSteps | null> {
  try {
    const res = await fetch(FARM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ action: "firststeps", session }),
    });
    const data = (await res.json().catch(() => null)) as (FirstSteps & { ok?: boolean }) | null;
    if (!data?.ok || !Array.isArray(data.steps)) return null;
    return { steps: data.steps, paidNow: data.paidNow ?? [], total: Number(data.total) || 0, finished: !!data.finished };
  } catch {
    return null;
  }
}
