/** Islands that residents raise from the sea: rules on the server (server/build/islands.sql), reached through the build webhook. */
import { BUILD_ENDPOINT } from "@/game/build/api";
import type { Cell, LandKind } from "./ground";
import type { IslandLot } from "./world";

const ERRORS = [
  "session", "not_found", "not_owner", "forbidden", "own_permit", "param", "place", "era", "permit_open", "permit", "busy", "cells", "lower", "occupied",
  "listed", "too_big", "shape", "group", "building", "nothing_to_give", "limit", "all_cells", "name", "name_taken",
] as const;
export type IslandError = (typeof ERRORS)[number] | "network";

export interface LandRule {
  kind: LandKind;
  height: number;
  /** The whole price of a tile from open water; raising a tile costs the difference. */
  tide: number;
  goods: Record<string, number>;
  days: number;
  /** What a tile adds to the registry price of its lot, on which land earns and is taxed. */
  value: number;
}
export interface IslandRules {
  params: { island_fill_pct: number; island_scale: number; island_vote_hours: number; island_group: number };
  kinds: LandRule[];
}
export interface IslandWork {
  plotId: number;
  cells: Cell[];
  status: "open" | "building";
  readyAt: string | null;
  pct: number;
}
export interface MyWork extends IslandWork {
  need: Record<string, number>;
  given: Record<string, number>;
  days: number;
}
export interface Islands {
  lots: IslandLot[];
  works: IslandWork[];
  rules: IslandRules;
}
export interface PermitVote {
  plotId: number;
  address: string;
  who: string;
  endsAt: string;
  yes: number;
  no: number;
  mine: boolean | null;
  own: boolean;
}
export interface MyIslands {
  work: MyWork | null;
  permits: { plotId: number; status: "open" | "granted" | "refused"; endsAt: string }[];
  /** The Ocean Age is open in the founding lands. */
  era: boolean;
  /** TIDE that may be spent on an island (welcome coins only buy land). */
  free: number;
  store: Record<string, number>;
  council: boolean;
  votes: PermitVote[];
}

export type IslandResult<T> = { ok: true; data: T; error?: undefined } | { ok: false; data?: undefined; error: IslandError };

const call = async <T>(body: Record<string, unknown>): Promise<IslandResult<T>> => {
  try {
    const res = await fetch(BUILD_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (data?.ok) return { ok: true, data: data as T };
    return { ok: false, error: ERRORS.find((e) => e === data?.error) ?? "network" };
  } catch {
    return { ok: false, error: "network" };
  }
};

export const fetchIslands = () => call<Islands>({ action: "islands" });
export const fetchMyIslands = (session: string) => call<MyIslands>({ action: "island_me", session });
export const askPermit = (session: string, plotId: number) => call<{ status: string }>({ action: "island_permit", session, plotId });
export const votePermit = (session: string, plotId: number, yes: boolean) => call<{ status: string }>({ action: "island_vote", session, plotId, yes });
export const startIsland = (session: string, plotId: number, cells: Cell[]) => call<{ work: IslandWork }>({ action: "island_start", session, plotId, cells });
/** Everything I have that the work still needs. */
export const giveIsland = (session: string, plotId: number) => call<{ work: MyWork }>({ action: "island_give", session, plotId });
export const cancelIsland = (session: string, plotId: number) => call<object>({ action: "island_cancel", session, plotId });
export const splitLot = (session: string, plotId: number, cells: [number, number][]) => call<{ lot: number; address: string }>({ action: "island_split", session, plotId, cells });
export const nameIsland = (session: string, plotId: number, name: string) => call<{ name: string | null }>({ action: "island_name", session, plotId, name });

/** What a plan takes by the server's rule. `was` tells what stands on a tile now. */
export function planCost(rules: IslandRules, cells: Cell[], was: (x: number, y: number) => LandKind | undefined) {
  const rule = (k?: LandKind) => rules.kinds.find((r) => r.kind === k);
  const need: Record<string, number> = { tide: 0 };
  let days = 0;
  for (const [x, y, kind] of cells) {
    const to = rule(kind);
    const from = rule(was(x, y));
    if (!to) continue;
    need.tide += to.tide - (from?.tide ?? 0);
    days += to.days - (from?.days ?? 0);
    for (const [good, qty] of Object.entries(to.goods)) {
      const q = qty - (from?.goods[good] ?? 0);
      if (q > 0) need[good] = (need[good] ?? 0) + q;
    }
  }
  return { need, days: Math.max(1, Math.ceil(days / rules.params.island_scale)) };
}
