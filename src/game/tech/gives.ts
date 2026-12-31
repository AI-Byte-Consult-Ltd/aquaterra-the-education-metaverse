/** What an era gives a resident, for the Eras page and the build window. The server counts it: server/tech/progress.sql, craft.sql and islands.sql. */
import type { TechTree } from "./api";
import type { Progress } from "./progress";

/** Parameters era_income_pct and tool_pct as they are before the resident's own answer of the server is here. */
export const DEFAULT_RULES: Pick<Progress["rules"], "era_income_pct" | "tool_pct"> = { era_income_pct: 10, tool_pct: 4 };
const RECIPES: Record<number, string[]> = { 1: ["furniture", "tools", "engine"], 2: ["appliances", "car", "boat"], 3: ["seapod"], 4: ["satellite"], 5: ["nicscore"] };

export interface EraGives {
  /** Extra income of a home of this era over a home of the eras its land began with, percent. */
  home: number;
  /** Extra output with the tools of this era, percent. */
  tools: number;
  recipes: string[];
  /** Residents may raise an island of their own. */
  island: boolean;
}
export function eraGives(tree: Pick<TechTree, "eras" | "realm">, era: number, rules = DEFAULT_RULES): EraGives {
  const pos = tree.eras.find((e) => e.era === era)?.pos ?? 0;
  const start = Math.max(0, ...tree.eras.filter((e) => e.start).map((e) => e.pos));
  return { home: Math.max(0, pos - start) * rules.era_income_pct, tools: pos * rules.tool_pct, recipes: RECIPES[era] ?? [], island: era === 3 && tree.realm === "founding" };
}
