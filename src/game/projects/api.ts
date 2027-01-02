/*
 * City projects, district levels and the morning briefing of NICS AI. Same backend as farms:
 * n8n "[73 PUBLIC] AquaTerra Farm" hands the request to aquaterra_farm(), which passes the actions
 * projects | give | briefing to aquaterra_projects() (server/projects/projects.sql).
 */
import { FARM_ENDPOINT } from "@/game/farm/api";

export const PROJECT_ERRORS = [
  "session", "not_found", "done", "not_needed", "complete", "units", "insufficient", "nothing", "action",
] as const;
export type ProjectError = (typeof PROJECT_ERRORS)[number] | "network";
const KNOWN = new Set<string>(PROJECT_ERRORS);
export type Result<T> = { ok: true; data: T; error?: undefined } | { ok: false; data?: undefined; error: ProjectError };

export type Rank = "newcomer" | "settler" | "homesteader" | "builder";

export interface ProjectPart {
  /** a good of the storehouse, or null for Tide */
  good: string | null;
  goal: number;
  given: number;
  price: number;
  /** with a session: what my storehouse holds of it */
  have?: number | null;
}
export interface CityProject {
  key: string;
  status: "open" | "done";
  openedAt: string;
  doneAt: string | null;
  /** 0..1 */
  pct: number;
  parts: ProjectPart[];
  builders: { name: string; handle: string | null; value: number; me: boolean }[];
  builderCount: number;
  mine: number | null;
  /** with a session: I gave something, however small */
  gave?: boolean;
}
export interface DistrictScore { name: string; people: number; jobs: number; score: number; level: number }
export interface ProjectsView {
  projects: CityProject[];
  districts: DistrictScore[];
  laws: { town: number; city: number; metropolis: number; builderMin: number };
  rank?: Rank;
  balance?: number;
  given?: number;
}
export interface Briefing {
  day: string;
  streak: {
    days: number;
    best: number;
    /** 1..7: day of the current week of the streak (prizes since 2026-12-20) */
    weekDay?: number;
    /** TIDE the next full week pays */
    nextPrize?: number;
    /** TIDE paid today for a full week, or null */
    prize?: number | null;
    /** districts visited at least once, of all districts, and the TIDE a new one pays */
    explored?: number;
    districts?: number;
    explorePrize?: number;
    /** daily chest (since 1.5.0): TIDE paid today, day 1..7 of the week, and what tomorrow pays */
    chest?: number;
    chestDay?: number;
    chestTomorrow?: number;
  };
  rank: Rank;
  steps: { plot: boolean; grow: boolean; city: boolean };
  order: { id: number; good: string; left: number; have: number } | null;
  questsLeft: number;
  project: { key: string; pct: number; canGive: boolean } | null;
  /** fields ready to harvest */
  ready: number;
}

async function call<T>(body: Record<string, unknown>): Promise<Result<T>> {
  try {
    const res = await fetch(FARM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as T };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as ProjectError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const fetchProjects = (session?: string | null) => call<ProjectsView>({ action: "projects", ...(session ? { session } : {}) });
export const giveToProject = (session: string, project: string, good: string | null, units: number) =>
  call<{ given: number; good: string | null; project: string }>({ action: "give", session, project, crop: good ?? "tide", units });
export const fetchBriefing = (session: string) => call<Briefing>({ action: "briefing", session });

/** Level names by number (server/projects/projects.sql aquaterra_district_level). */
export const LEVELS = ["frontier", "settlement", "town", "city", "metropolis"] as const;
