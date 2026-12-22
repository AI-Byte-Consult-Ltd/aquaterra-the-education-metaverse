/**
 * One next goal from NICS at a time: the first step a resident has not taken yet, in the order
 * a new player meets the game. Things that wait (a catch, a delivery, income) come first.
 * Rewards are what the step really gives in the game, nothing promised on top.
 */
import type { Thing } from "./things";

export type GoalKey =
  | "settle" | "plot" | "haul" | "delivery" | "income" | "farm" | "reap" | "house" | "decor" | "vehicle" | "boat" | "fish" | "route" | "visit" | "quests";

export interface GoalState {
  guest: boolean;
  plots: number;
  /** Buildings of mine (built by me, not the starter preview), and income waiting in them. */
  buildings: number;
  /** The home of the Starter Pack is paid and waits to be built. */
  freeHome?: boolean;
  pending: number;
  /** Fields of mine growing now, and how many of them are ripe. */
  fields: number;
  ripe: number;
  things: Thing[];
  /** Goods in my storehouse (for a trade route). */
  storeUnits: number;
  /** A neighbour visited (liked or signed) today. */
  visitedToday: boolean;
}

export function nextGoal(s: GoalState): GoalKey {
  if (s.guest) return "settle";
  if (s.plots === 0) return "plot";
  if (s.freeHome) return "house";
  const mine = s.things.filter((t) => t.mine);
  if (mine.some((t) => t.ready && t.away?.kind === "fish")) return "haul";
  if (mine.some((t) => t.ready && t.away?.kind === "route")) return "delivery";
  if (s.pending > 0) return "income";
  if (s.ripe > 0) return "reap";
  // a home costs more than a newcomer has: the first field comes first and helps pay for it
  if (s.buildings === 0 && s.fields === 0) return "farm";
  if (s.buildings === 0) return "house";
  if (!mine.some((t) => t.group === "decor")) return "decor";
  if (!mine.some((t) => t.group === "vehicle" || t.kind === "yacht")) return "vehicle";
  if (!mine.some((t) => t.group === "boat" && t.kind !== "yacht")) return "boat";
  if (mine.some((t) => t.group === "boat" && t.kind !== "yacht" && !t.away)) return "fish";
  if (s.storeUnits > 0 && mine.some((t) => t.group === "vehicle" && !t.away)) return "route";
  if (!s.visitedToday) return "visit";
  return "quests";
}

const VISIT_KEY = "aquaterra-visited";
const today = () => new Date().toISOString().slice(0, 10);
export const visitedToday = () => {
  try {
    return localStorage.getItem(VISIT_KEY) === today();
  } catch {
    return false;
  }
};
export const markVisited = () => {
  try {
    localStorage.setItem(VISIT_KEY, today());
  } catch {
    /* ignore */
  }
};
