import type { Language } from "@/i18n/translations";
import type { LotKind, NamingError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${x}s` : `${x}s`;
};

const en = {
  n,
  span,
  title: "Name Auction",
  short: "Name Auction",
  intro:
    "Put your name on the map of AquaTerra World. Every day a few streets, islands and ports go under the hammer for 24 hours. The highest bid wins the right to give the place its honorary name, shown to every resident forever. Addresses never change: your name stands beside them.",
  raised: (v: number) => `${n(v)} TIDE raised for the State Treasury`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `Each lot runs ${hours} hours. A new bid must beat the top by ${step}%. A bid in the last ${snipe} minutes adds ${snipe} minutes. When someone outbids you, your TIDE comes back at once. You may lead up to ${lead} lots at a time. The winning bid goes to the State Treasury.`,
  kinds: { street: "Street", island: "Island", port: "Port" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "On the block now",
  endsIn: (s: string) => `ends in ${s}`,
  ending: "closing…",
  reserve: (v: number) => `starts at ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`,
  noBids: "No bids yet",
  bids: (k: number) => `${k} bid${k === 1 ? "" : "s"}`,
  youLead: "You lead",
  bid: "Bid",
  minBid: (v: number) => `min ${n(v)}`,
  showMap: "Show on map",
  free: (v: number, held: number) => `Free: ${n(v)} TIDE${held ? ` · in bids: ${n(held)}` : ""}`,
  buyTide: "Buy TIDE",
  toName: "You won! Give it a name",
  namePh: "Honorary name (3–28 letters)",
  save: "Name it",
  hall: "Hall of Names",
  hallEmpty: "No names yet. The first ones are being won right now.",
  namedBy: (who: string) => `named by ${who}`,
  waiting: (who: string) => `won by ${who}, name coming soon`,
  clear: "Clear",
  signIn: "Sign in to bid",
  honor: (name: string, who: string) => `“${name}” · honorary name by ${who}`,
  toast: {
    bid: (v: number) => `Bid placed: ${n(v)} TIDE. Good luck!`,
    named: (s: string) => `“${s}” is on the map.`,
    cleared: "Name cleared.",
  },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    closed: "This lot is closed.",
    low: "Your bid is below the minimum.",
    limit: "You already lead as many lots as you may.",
    insufficient: "Not enough free TIDE.",
    name: "Use 3–28 letters, digits, spaces, - and ' (no links or brand names).",
    named: "It already has a name.",
    taken: "That name is already on the map.",
    forbidden: "Only the Founder can do that.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<NamingError, string>,
};

export type NamingStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, NamingStrings>> = { en };
export const namingStrings = (lang: Language): NamingStrings => registry[lang] ?? en;
