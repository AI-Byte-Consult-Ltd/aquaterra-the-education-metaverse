import type { Language } from "@/i18n/translations";

const n = (v: number) => Math.round(v).toLocaleString("en");

const en = {
  title: "Founding Citizens",
  short: "Founding Citizens",
  kicker: "100 seats · never reissued",
  headline: "Become a Founding Citizen of AquaTerra World",
  intro:
    "AquaTerra World is a living simulation world built by a small independent team, with its own AI, NICS, growing inside it. Only 100 people will ever be its Founding Citizens. Your number is yours forever and is never sold again.",
  gets: (tide: number) => [
    "A numbered seat, #1 to #100, in the order payments arrive",
    "Your name on the memorial stele by the First Light Tower",
    "A permanent Founding Citizen badge on your profile",
    `${n(tide)} TIDE to start building, credited at once`,
  ],
  honest: "The stele and the badge are being made now and arrive in the game soon. Your seat and its number are kept from the moment your payment arrives.",
  left: (l: number, s: number) => `${l} of ${s} seats left`,
  soldOut: "All 100 seats are taken. Thank you, founders.",
  mine: (k: number) => `You are Founding Citizen #${k}. Thank you for building this world with us.`,
  payCard: (p: string) => `Pay ${p} by card`,
  payCrypto: (p: string, c: string) => `Pay ${p} ${c}`,
  signIn: "Sign in to take a seat",
  waitingCrypto: "Your crypto order is open in the wallet: send the exact amount there and your seat is yours.",
  toWallet: "Open the wallet",
  storeNote: "Seats are sold on the website: open aquaterra.aibyteconsult.com/founders in your browser.",
  seatsTitle: "The stele",
  free: "free",
  failed: "No connection to the city. Please try again.",
};

export type FoundersStrings = typeof en;
const registry: Partial<Record<Language, FoundersStrings>> = { en };
export const foundersStrings = (lang: Language): FoundersStrings => registry[lang] ?? en;
