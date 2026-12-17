import type { Language } from "@/i18n/translations";
import type { EstateError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");

const en = {
  n,
  title: "Estates & Levels",
  short: "Estates",
  intro: (pct: number, max: number) =>
    `Raise your buildings, level by level. Each level adds +${pct}% to the daily income of a cottage or a skyscraper, up to level ${max}. Growing districts pay too: buildings in a Town, a City or a Metropolis earn more. Fill your district with homes and companies and everyone there gains.`,
  levelName: ["Standard", "Renovated", "Comfort", "Premium", "Luxury", "Iconic"],
  districtName: ["Frontier", "Settlement", "Town", "City", "Metropolis"],
  kind: { cottage: "Cottage", tower: "Skyscraper" } as Record<string, string>,
  floors: (f: number) => `${f} floors`,
  perDay: (v: number) => `${v.toFixed(1)} TIDE a day`,
  base: (v: number) => `base ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE waiting`,
  up: (p: number) => `Level up · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} building materials${have > 0 ? ` (you have ${n(have)})` : ""}${depot && need > have ? `, the rest from the Depot at ${depot.toFixed(2)} each` : ""}`,
  max: "Top level",
  notReady: "Still being built",
  none: "You have no finished buildings yet. Build a cottage or a skyscraper on your plot first.",
  districts: "Districts that pay a bonus",
  noDistricts: "No district is a Town yet. Homes and companies make a district grow.",
  bonusTable: (t: number, c: number, m: number) => `Town +${t}% · City +${c}% · Metropolis +${m}%`,
  score: (s: number) => `score ${n(s)}`,
  signIn: "Sign in to see your estates",
  toast: { up: (l: string) => `Now ${l}!` },
  errors: {
    session: "Please sign in again.",
    not_owner: "That is not your plot.",
    no_building: "There is no building there.",
    building: "Wait until it is finished.",
    max_level: "Top level already.",
    insufficient: "Not enough free TIDE.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<EstateError, string>,
};

export type EstateStrings = typeof en;
const registry: Partial<Record<Language, EstateStrings>> = { en };
export const estateStrings = (lang: Language): EstateStrings => registry[lang] ?? en;
