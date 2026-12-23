import type { Language } from "@/i18n/translations";

const s = (v: number) => (v === 1 ? "" : "s");

const en = {
  title: "While you were away",
  hours: (v: number) => `${v} hour${s(v)}`,
  days: (v: number) => `${v} day${s(v)}`,
  built: (name: string) => `${name} built a house near you`,
  tower: (name: string) => `${name} built a skyscraper near you`,
  see: "Go and see",
  more: (v: number, d: string) => `${v} more new home${s(v)} in ${d}`,
  passed: "Passed",
  rejected: "Not passed",
  votes: (yes: number, no: number) => `${yes} for, ${no} against`,
  prices: "Harvest prices",
  ready: (v: number) => `${v} of your fields ${v === 1 ? "is" : "are"} ripe`,
  harvest: "Harvest",
  go: "Back to my world",
};
export type AwayStrings = typeof en;

const packs: Partial<Record<Language, AwayStrings>> = { en };
export const awayStrings = (language: Language): AwayStrings => packs[language] ?? en;
