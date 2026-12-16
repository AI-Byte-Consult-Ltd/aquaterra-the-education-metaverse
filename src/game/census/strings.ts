import type { Language } from "@/i18n/translations";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "District Rating",
  short: "District Rating",
  intro:
    "Which district is the most alive? Every home on an owned plot brings city residents, every farm and works brings jobs. Each week the census writes the rating down: landowners of the first district and of the district that climbed the most share a prize from the Reserve.",
  census: (k: number) => `Census #${k}`,
  nextIn: (s: string) => `Next census in ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE for the first district · 🚀 ${n(rising)} TIDE for the biggest climb`,
  lastAwards: "Last census",
  award: { top: "First place", rising: "Biggest climb" } as Record<string, string>,
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE to ${owners} landowner${owners === 1 ? "" : "s"}`,
  youWon: (all: number, last: number) => `You earned ${n(all)} TIDE from censuses${last ? ` (${n(last)} last time)` : ""}`,
  people: "residents",
  jobs: "jobs",
  owners: "owners",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} plots owned`,
  mine: (k: number) => `You own ${k}`,
  levels: ["Frontier", "Settlement", "Town", "City", "Metropolis"],
  onlyMine: "My districts",
  all: "All districts",
  empty: "Help your district climb: build homes, start farms and works.",
  toMap: "Find land on the map",
};

export type CensusStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, CensusStrings>> = { en };
export const censusStrings = (lang: Language): CensusStrings => registry[lang] ?? en;
