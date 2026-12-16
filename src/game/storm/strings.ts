import type { Language } from "@/i18n/translations";
import type { StormError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "Storm Watch",
  short: "Storm Watch",
  intro: (days: number) =>
    `Every ${days} days a storm rolls in from the ocean. The whole city prepares together: sandbags, seawalls, lighthouses on full beam. When it passes, the Reserve pays everyone back for what they gave, and more if the city held.`,
  heading: (name: string) => `Storm ${name}`,
  heads: (d: string) => `heading for ${d}`,
  passesIn: (s: string) => `passes in ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} points`,
  helpers: (k: number) => `${k} ${k === 1 ? "helper" : "helpers"}`,
  held: "Goal reached: the city holds!",
  help: "How you can help",
  shift: "Work a shift",
  shiftDone: "Shift done today. Come back tomorrow.",
  shiftNote: "Free, once a day.",
  give: "Send goods",
  giveNote: "From your storehouse. 1 point for every TIDE of Reserve price; the goods go to the State stock.",
  fund: "Defence fund",
  fundNote: "TIDE to the State Treasury, 1 point a TIDE.",
  emptyStore: "Your storehouse is empty.",
  units: "Units",
  amount: "TIDE",
  send: "Send",
  points: (v: number) => `+${n(v)} points`,
  rewards: "Rewards",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `What you give comes back from the Reserve, times the city's progress (up to 100%).`,
    `Shifts pay ${n(tide)} TIDE a point the same way.`,
    `If the goal is reached: +${n(pct)}% on top, and the three biggest helpers get ${top.map(n).join(" / ")} TIDE more.`,
    `Nothing you built can be damaged. A missed goal only means smaller rewards.`,
  ],
  you: (p: number) => `Your help this storm: ${n(p)} points`,
  earned: (v: number) => `Earned from storms: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `Last storm ${name}: ${n(p)} points, #${place}, ${n(tide)} TIDE`,
  top: "Biggest helpers",
  noTop: "Nobody has helped yet. Be the first.",
  past: "Past storms",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "held",
  missedShort: "partly held",
  paid: (v: number) => `${n(v)} TIDE paid`,
  weathered: (k: number) => `Storms weathered: ${k}`,
  signIn: "Sign in to help",
  toast: { added: (p: number) => `+${n(p)} points for the city` },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    insufficient: "Not enough free TIDE.",
    units: "How many?",
    nothing: "Not enough goods in your storehouse.",
    shift_done: "You already worked a shift today.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<StormError, string>,
};

export type StormStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, StormStrings>> = { en };
export const stormStrings = (lang: Language): StormStrings => registry[lang] ?? en;
