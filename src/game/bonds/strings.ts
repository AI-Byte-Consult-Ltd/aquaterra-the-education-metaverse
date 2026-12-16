import type { Language } from "@/i18n/translations";
import type { BondError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "Offices & Bonds",
  short: "Offices & Bonds",
  intro:
    "Back the districts you believe in. Lend TIDE to a district with a bond and get it back with a coupon, or open an office there and earn every day from the life of the district. The more districts your offices cover, the stronger your network.",
  tabs: { bonds: "District bonds", offices: "Offices" } as Record<string, string>,
  total: (v: number) => `${n(v)} TIDE backing the districts`,
  bondsIntro: (unit: number, max: number) =>
    `Bonds come in multiples of ${n(unit)} TIDE, up to ${n(max)} TIDE at a time. The money goes to the Reserve and builds the district; at maturity you get it back with the coupon. No early redemption.`,
  district: "District",
  amount: "Amount, TIDE",
  term: "Term",
  termOpt: (d: number, r: number) => `${d} days · ${r}%`,
  coupon: (v: number) => `coupon ${n(v)} TIDE`,
  buy: "Buy bond",
  mine: "Your bonds",
  outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE in bonds`,
  matures: (s: string) => `matures in ${s}`,
  matured: "matured",
  repaid: "repaid",
  redeem: "Redeem matured",
  coupons: (v: number) => `Coupons earned: ${n(v)} TIDE`,
  backed: "Most backed districts",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `An office costs ${n(price)} TIDE, one per district, ${seats} seats a district. It earns ${n(base)} TIDE a day plus a share of ${pct}% a day of the bonds in that district (up to ${n(max)} a day). Every extra district in your network adds +${net}% to all your offices (up to +${netMax}%). Income waits for you up to ${cap} days.`,
  myOffices: "Your offices",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/day`,
  pending: (v: number) => `${n(v)} ready`,
  earned: (v: number) => `Offices earned: ${n(v)} TIDE`,
  collect: "Collect",
  seats: (k: number, max: number) => `${k}/${max} seats`,
  open: (p: number) => `Open office · ${n(p)}`,
  yours: "Your office",
  full: "Full",
  signIn: "Sign in to invest",
  toast: {
    bought: "Bond bought. The district thanks you.",
    redeemed: (k: number, v: number) => `${k} bond${k === 1 ? "" : "s"} repaid: ${n(v)} TIDE`,
    opened: "Office open. Welcome to the district!",
    collected: (v: number) => `Collected ${n(v)} TIDE`,
  },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    term: "Choose 7, 14 or 28 days.",
    units: "Use a multiple of 100 TIDE.",
    limit: "That is more than you may hold in bonds.",
    insufficient: "Not enough free TIDE.",
    not_ready: "Nothing is ready yet.",
    owned: "You already have an office there.",
    full: "All seats in that district are taken.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<BondError, string>,
};

export type BondStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, BondStrings>> = { en };
export const bondStrings = (lang: Language): BondStrings => registry[lang] ?? en;
