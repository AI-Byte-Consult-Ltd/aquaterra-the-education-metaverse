import type { Language } from "@/i18n/translations";
import type { CaravanError } from "./api";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });

const en = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Star Caravan",
  short: "Caravan",
  merchant: "Zahir al-Najm",
  epithet: "merchant of the Amber Stars",
  intro:
    "From a world beyond the stars, the merchant Zahir al-Najm brings his caravan through the Star Gate a few times a day. He buys harvest, sea farm catch, resources, materials and Orbit goods, and pays well for what his world needs. From his holds he sells rare lots you may not find on the Harvest Market. He stays only a short while.",
  here: (leaves: number) => `Zahir is in First Light City · leaves in ${span(leaves)}`,
  away: (next: number, at: number) => `The caravan is beyond the stars · next arrival in ${span(next)} (${clock(at)})`,
  banner: (leaves: number) => `The Star Caravan is in town · ${span(leaves)} left`,
  bannerSoon: (next: number) => `Star Caravan arrives in ${span(next)}`,
  visit: "Visit the caravan",
  showOnMap: "Show on the map",
  schedule: "Arrivals today, your time",
  stays: (m: number) => `He stays ${m} minutes each time.`,
  greeting: [
    "Peace upon your harvest, friend. My camels have crossed seven skies for goods like yours.",
    "Ah, a trader of First Light! Show me your storehouse and I will show you the price of the stars.",
    "In my world your wheat is gold and your steel is song. Come, let us trade.",
  ],
  farewell: "My lanterns are packed. Until the stars turn again.",
  buys: "He buys",
  buysHint: "The goods his world wants most fetch a premium. He pays from the AquaTerra Reserve.",
  sells: "He sells",
  sellsHint: "Rare lots from his holds. Only while stock lasts.",
  wanted: "Wanted",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% vs Reserve` : `${pct}% vs Reserve`),
  youHave: (u: number) => `You have ${n(u)}`,
  wantsLeft: (u: number) => `Takes ${n(u)} more`,
  stockLeft: (u: number) => `${n(u)} in his holds`,
  soldOut: "Sold out",
  full: "He has enough",
  sell: "Sell",
  buy: "Buy",
  all: "All",
  purse: (got: number, cap: number) => `He can still pay you ${tide(Math.max(0, cap - got))} this visit (of ${tide(cap)}).`,
  purseCap: (u: number) => `With what is left of his purse this visit he takes at most ${n(u)}.`,
  taxNote: (pct: number) => `${pct}% of every sale to him and ${pct}% import duty on every purchase go to the State Treasury.`,
  free: (v: number) => `Free Tide: ${tide(v)}`,
  signIn: "Sign in to trade with the merchant.",
  storehouse: "Your storehouse",
  emptyStore: "Your storehouse is empty. Harvest a field or run a company first.",
  deals: "Your deals with the caravan",
  noDeals: "No deals yet.",
  dealSell: (q: number, g: string, net: number) => `Sold ${n(q)} ${g} · got ${tide(net)}`,
  dealBuy: (q: number, g: string, cost: number) => `Bought ${n(q)} ${g} · paid ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `Sold ${n(q)} ${g} for ${tide(net)} (tax ${tide(tax)} to the State Treasury)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `Bought ${n(q)} ${g} for ${tide(cost)} + ${tide(tax)} import duty`,
  traders: (k: number) => `${n(k)} ${k === 1 ? "resident has" : "residents have"} traded with him this visit`,
  farm: "Farms and market",
  errors: {
    session: "Please sign in again.",
    away: "The caravan has left. Come back at the next arrival.",
    good: "He does not trade in this.",
    units: "Check the number of units.",
    nothing: "Not enough in your storehouse.",
    demand: "He has bought all he wants of this good this visit.",
    purse: "He has paid you all he can this visit.",
    too_little: "Too little to be worth a whole TIDE.",
    not_sold: "He does not sell this good this visit.",
    stock: "Sold out.",
    insufficient: "Not enough free Tide (welcome Tide is for land only).",
    action: "Something went wrong.",
    network: "No connection to the caravan. Try again.",
  } satisfies Record<CaravanError, string>,
};

export type CaravanStrings = typeof en;

/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, CaravanStrings>> = { en };

export const caravanStrings = (lang: Language): CaravanStrings => registry[lang] ?? en;
