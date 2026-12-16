import type { Language } from "@/i18n/translations";
import type { SeasonError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  days,
  title: "Seasons",
  short: "Season Pass",
  seasonName: (k: string) => `Season of ${({ tides: "Tides", embers: "Embers", bloom: "Bloom", stars: "Stars", harvest: "Harvest", storms: "Storms", lanterns: "Lanterns", frost: "Frost" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s: number) => `Season ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Every season the city sets missions. Farm, fish, walk the shore, hunt for treasure, travel and build: everything you really do counts. Earn XP, climb 20 levels and claim rewards. With the Gold Pass every level pays more, plus NICS relics.",
  signIn: "Sign in to play the season",
  endsIn: (s: string) => `Ends in ${s}`,
  level: (l: number, max: number) => `Level ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `${n(x)} XP to the next level`,
  maxed: "Top level reached",
  checkin: (xp: number) => `Daily check-in · +${xp} XP`,
  checkedIn: "Checked in today",
  checkins: (c: number) => `${c} check-in${c === 1 ? "" : "s"} this season`,
  claimAll: (k: number) => `Claim ${k} reward${k === 1 ? "" : "s"}`,
  nothingToClaim: "No rewards waiting",
  gold: "Gold Pass",
  goldOwned: "Gold Pass active",
  buyGold: (p: number) => `Get the Gold Pass · ${n(p)} TIDE`,
  goldNote: "More TIDE on every level and NICS relics on levels 10 and 20. Pays back when you reach the top.",
  trackFree: "Free",
  trackGold: "Gold",
  rewardFind: { rare: "rare Find", relic: "NICS relic" } as Record<string, string>,
  missionsTitle: "Season missions",
  missions: {
    harvest: "Harvest your fields",
    haul: "Bring in hauls from the sea",
    comb: "Walk the shore",
    dig: "Dig in the treasure hunt",
    travel: "Travel the world",
    plot: "Buy land plots",
    reserve: "Sell crops to the Reserve",
    set: "Complete a museum set",
    treasure: "Find a treasure of NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Done",
  go: "Go",
  leadersTitle: "Season leaders",
  noLeaders: "Check in to join the season table.",
  checkinToast: (xp: number) => `Checked in: +${xp} XP`,
  passToast: "Gold Pass active. Enjoy the season!",
  claimToast: (k: number, tide: number) => `${k} reward${k === 1 ? "" : "s"} claimed: +${n(tide)} TIDE`,
  findToast: (k: number) => `and ${k} Find${k === 1 ? "" : "s"} for your museum box`,
  errors: {
    session: "Please sign in again.",
    done: "You already checked in today.",
    owned: "You already have the Gold Pass this season.",
    insufficient: "Not enough free TIDE.",
    nothing: "No rewards waiting yet.",
    busy: "One moment, try again.",
    treasury_empty: "The Reserve is empty right now.",
    action: "Something went wrong.",
    network: "No connection to the city. Please try again.",
  } satisfies Record<SeasonError, string>,
};

export type SeasonStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, SeasonStrings>> = { en };
export const seasonStrings = (lang: Language): SeasonStrings => registry[lang] ?? en;
