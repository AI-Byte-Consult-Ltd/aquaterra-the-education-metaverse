/**
 * What AquaTerra World costs the company (/costs).
 *
 * Real figures only, and only those Alexander has confirmed for publication: this file and the page are public.
 * While COSTS is empty, the page and its link in "Support the world" stay hidden.
 * Yearly and one-time payments stand apart and are not in the sum of a month.
 */
export const COST_KINDS = ["server1", "server2", "ai", "hosting", "ads", "fees", "team", "other"] as const;
export type CostKind = (typeof COST_KINDS)[number];

export const PLANNED_KINDS = ["iosBuilds", "posting", "nftStorage", "domain", "legal"] as const;
export type PlannedKind = (typeof PLANNED_KINDS)[number];

export interface CostMonth {
  /** YYYY-MM */
  month: string;
  /** Euro cents. A kind without spending is left out. */
  lines: Partial<Record<CostKind, number>>;
}
/** A payment under a proper name, the same in every language. Euro cents. `id`: its line in server/support/support.sql. */
export interface NamedCost { id: "apple" | "google"; name: string; cents: number }

export const COSTS: CostMonth[] = [
  { month: "2026-12", lines: { server1: 1804, server2: 10900, ai: 28500, hosting: 800 } },
];
export const YEARLY: NamedCost[] = [{ id: "apple", name: "Apple Developer", cents: 9900 }];
export const ONE_TIME: NamedCost[] = [{ id: "google", name: "Google Developer", cents: 2500 }];
/** A rough estimate of the living costs of the two people of the team for a month, euro cents. The project does not pay it: never a line of COSTS. */
export const LIVING_COSTS: number | null = 168400;
/** What may come later: names only, no guessed prices. */
export const PLANNED: (CostKind | PlannedKind)[] = ["ads", "iosBuilds", "posting", "nftStorage", "fees", "domain", "legal"];

export const totalOf = (m: CostMonth): number => Object.values(m.lines).reduce((a, c) => a + c, 0);

/** The newest month first. */
export const sortedCosts = (all: CostMonth[] = COSTS): CostMonth[] => [...all].sort((a, b) => b.month.localeCompare(a.month));
export const hasCosts = COSTS.length > 0;
