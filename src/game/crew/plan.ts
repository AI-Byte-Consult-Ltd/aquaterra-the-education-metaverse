/*
 * All crews with one button: who goes where. The server (server/city/sendall.sql) only checks the plan and carries it out,
 * so what the resident sees before the tap is exactly what happens.
 */
import { rateWith, type CrewPlace, type CrewView } from "./api";

export type Goal = "tide" | "harvest" | "even";
export type Group = "field" | "sea" | "works";
export const GOALS: Goal[] = ["tide", "harvest", "even"];
export const GROUPS: Group[] = ["field", "sea", "works"];
export interface PlanChoice {
  goal: Goal;
  /** Kinds of places the resident took off: their crews stay as they are. */
  skip: Group[];
  /** 2: up to a double crew, 1: a full one. */
  size: 1 | 2;
}
export const FIRST_CHOICE: PlanChoice = { goal: "tide", skip: [], size: 2 };

export const groupOf = (kind: string): Group => (kind === "farm" ? "field" : kind === "seafarm" ? "sea" : "works");
/** An older server does not tell what a place is worth and does not take a plan. */
export const canSendAll = (v: CrewView | null) => !!v && v.places.length > 0 && v.places.every((p) => p.worth !== undefined);

export interface Plan {
  /** People in each place that gets a crew. */
  crew: Map<number, number>;
  /** Places whose crew changes. */
  moves: number;
  /** People at work in the chosen places. */
  sent: number;
  /** People still free afterwards. */
  free: number;
  /** Output of every place afterwards, 1 = 100%. */
  rate: Map<number, number>;
  workers: Map<number, number>;
  /** Goods a day at the Reserve price, in Tide: now and afterwards. */
  now: number;
  then: number;
  /** People missing until every chosen place has what was asked for. */
  missing: number;
}

const locked = (p: CrewPlace, now: number) => p.crew !== null && !!p.freeAt && new Date(p.freeAt).getTime() > now;

export function makePlan(view: CrewView, choice: PlanChoice, now = Date.now()): Plan {
  const { laws } = view;
  const mine = view.places.filter((p) => p.jobs > 0 && !choice.skip.includes(groupOf(p.kind)));
  const chosen = new Set(mine.map((p) => p.plotId));
  const crew = new Map<number, number>();
  // a crew on its shift can grow but not leave
  for (const p of mine) crew.set(p.plotId, locked(p, now) ? p.crew! : 0);
  const others = view.places.reduce((s, p) => s + (chosen.has(p.plotId) ? 0 : p.crew ?? 0), 0);
  let left = Math.max(0, view.people - others - [...crew.values()].reduce((a, b) => a + b, 0));
  const top = (p: CrewPlace, times: number) => times * p.jobs;
  const fill = (p: CrewPlace, times: number) => {
    const n = Math.min(left, Math.max(0, top(p, times) - crew.get(p.plotId)!));
    crew.set(p.plotId, crew.get(p.plotId)! + n);
    left -= n;
  };
  /** Tide a day that one more worker adds while the place has `have` people. */
  const gain = (p: CrewPlace, have: number) => (p.worth ?? 0) * (rateWith(p, laws, have + 1) - rateWith(p, laws, have));
  const best = (list: CrewPlace[]) => {
    const steps = list.flatMap((p) => Array.from({ length: choice.size }, (_, i) => ({ p, times: i + 1, gain: Math.min(gain(p, 0), gain(p, i * p.jobs)) })));
    steps.sort((a, b) => b.gain - a.gain || a.times - b.times || a.p.plotId - b.p.plotId);
    for (const s of steps) fill(s.p, s.times);
  };

  if (choice.goal === "even") {
    // always one more to the place with the smallest share of its workers
    const open = mine.filter((p) => crew.get(p.plotId)! < top(p, choice.size));
    while (left > 0 && open.length) {
      let k = 0;
      const share = (p: CrewPlace) => crew.get(p.plotId)! / p.jobs;
      for (let i = 1; i < open.length; i++) if (share(open[i]) < share(open[k])) k = i;
      const p = open[k];
      crew.set(p.plotId, crew.get(p.plotId)! + 1);
      left--;
      if (crew.get(p.plotId)! >= top(p, choice.size)) open.splice(k, 1);
    }
  } else if (choice.goal === "harvest") {
    // workers count at the moment of the harvest: first the fields that ripen before this shift is over
    const soon = now + laws.shiftHours * 3_600_000;
    const ripe = mine.filter((p) => p.readyAt && new Date(p.readyAt).getTime() <= soon);
    best(ripe);
    best(mine.filter((p) => !ripe.includes(p)));
  } else best(mine);

  // places without a crew of their own share the people left, as on the server
  const pool = view.places.filter((p) => p.jobs > 0 && (chosen.has(p.plotId) ? !crew.get(p.plotId) : p.crew === null));
  const jobs = pool.reduce((s, p) => s + p.jobs, 0);
  const share = jobs ? Math.min(1, left / jobs) : 0;
  const rate = new Map<number, number>();
  const workers = new Map<number, number>();
  for (const p of view.places) {
    const n = pool.includes(p) ? p.jobs * share : crew.get(p.plotId) || p.crew || 0;
    workers.set(p.plotId, Math.round(n));
    rate.set(p.plotId, rateWith(p, laws, n));
  }
  const worth = (of: (p: CrewPlace) => number) => view.places.reduce((s, p) => s + (p.worth ?? 0) * of(p), 0);
  return {
    crew,
    moves: mine.filter((p) => crew.get(p.plotId) !== (p.crew ?? 0)).length,
    sent: mine.reduce((s, p) => s + crew.get(p.plotId)!, 0),
    free: left,
    rate,
    workers,
    now: worth((p) => Number(p.rate)),
    then: worth((p) => rate.get(p.plotId)!),
    missing: mine.reduce((s, p) => s + Math.max(0, top(p, choice.size) - crew.get(p.plotId)!), 0),
  };
}

/** The plan as the server reads it: plot:people,plot:people. Only what changes. */
export const planText = (view: CrewView, plan: Plan) =>
  view.places.filter((p) => plan.crew.has(p.plotId) && plan.crew.get(p.plotId) !== (p.crew ?? 0)).map((p) => `${p.plotId}:${plan.crew.get(p.plotId)}`).join(",");

const KEY = "aquaterra.crewplan";
/** The choice of last time: the next time it really is one button. */
export function savedChoice(): PlanChoice {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null") as PlanChoice | null;
    if (c && GOALS.includes(c.goal) && Array.isArray(c.skip)) return { goal: c.goal, skip: GROUPS.filter((g) => c.skip.includes(g)), size: c.size === 1 ? 1 : 2 };
  } catch {
    // private mode or old data
  }
  return FIRST_CHOICE;
}
export function saveChoice(c: PlanChoice) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    // private mode
  }
}
