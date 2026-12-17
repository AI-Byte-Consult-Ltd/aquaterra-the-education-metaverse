import type { Language } from "@/i18n/translations";
import type { StorageError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");

const en = {
  n,
  tab: "Warehouse",
  intro: (free: number, fee: number, wh: number) =>
    `Your storehouse keeps ${n(free)} units for free. Above that the city charges rent: ${fee} TIDE a day for every 1,000 units over your space. Each warehouse adds ${n(wh)} units. Sell, ship or build with what you do not need.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} units`,
  rent: (r: number) => (r > 0 ? `Rent now: ${n(r)} TIDE a day` : "No rent: everything fits"),
  over: (u: number) => `${n(u)} units over your space`,
  warehouses: (k: number, max: number) => `Warehouses: ${k} / ${max}`,
  build: (p: number) => `Build a warehouse · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `Rent paid so far: ${n(t)} TIDE${g > 0 ? ` + goods worth ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "When free TIDE does not cover the rent, goods from your largest stock pay the rest (they go to the State storehouse).",
  goods: "In your storehouse",
  empty: "Your storehouse is empty.",
  signIn: "Sign in to see your storehouse",
  built: "Warehouse built: more space.",
  errors: {
    session: "Please sign in again.",
    limit: "You have the most warehouses allowed.",
    insufficient: "Not enough free TIDE.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<StorageError, string>,
};

export type StorageStrings = typeof en;
const registry: Partial<Record<Language, StorageStrings>> = { en };
export const storageStrings = (lang: Language): StorageStrings => registry[lang] ?? en;
