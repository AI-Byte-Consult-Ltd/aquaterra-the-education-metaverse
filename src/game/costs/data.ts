/**
 * What AquaTerra World costs the company, month by month (/costs).
 *
 * Real figures only, and only those Alexander has confirmed for publication: this file and the page are public.
 * A figure that is not known yet is null, and a month with a null is not published. While no month is ready,
 * the page and its link in "Support the world" stay hidden.
 */
export const COST_KINDS = ["server", "ai", "ads", "stores", "fees", "other"] as const;
export type CostKind = (typeof COST_KINDS)[number];

export interface CostMonth {
  /** YYYY-MM */
  month: string;
  /** Euro cents. A kind without spending is left out. */
  lines: Partial<Record<CostKind, number | null>>;
}

export const COSTS: CostMonth[] = [];

/** The sum of a month, or null while a figure is missing. */
export const totalOf = (m: CostMonth): number | null => {
  const v = Object.values(m.lines);
  return v.length === 0 || v.some((c) => c === null) ? null : v.reduce<number>((a, c) => a + (c ?? 0), 0);
};

/** Complete months, the newest first. */
export const publishedCosts = (all: CostMonth[] = COSTS): CostMonth[] =>
  all.filter((m) => totalOf(m) !== null).sort((a, b) => b.month.localeCompare(a.month));
