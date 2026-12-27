import { COST_KINDS, publishedCosts, type CostMonth } from "./data";

/** `npm run dev` with /costs?sample or /world?sample: the layout with every figure left blank. Not in the built site. */
export const isSample = import.meta.env.DEV && typeof window !== "undefined" && new URLSearchParams(window.location.search).has("sample");

const blank = (month: string): CostMonth => ({ month, lines: Object.fromEntries(COST_KINDS.map((k) => [k, null])) });

export const costMonths: CostMonth[] = isSample ? [blank("2026-12"), blank("2026-11")] : publishedCosts();
export const costsPath = isSample ? "/costs?sample" : "/costs";
