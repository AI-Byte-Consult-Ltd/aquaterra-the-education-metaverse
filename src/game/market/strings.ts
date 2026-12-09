import type { Language } from "@/i18n/translations";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

const en = {
  title: "City Market",
  backToWorld: "Back to the world",
  intro:
    "Every good of AquaTerra in one place: harvest, sea food, resources, building materials and crafted goods. Residents set their own prices; the Reserve price is the floor the city always pays.",
  stats: (goods: number, live: number, traded: number) => `${n(goods)} goods · ${n(live)} with open orders · ${n(traded)} units traded in 24 h`,
  all: "All",
  search: "Find a good",
  nothing: "Nothing matches.",
  reserve: "Reserve",
  bid: "Buying at",
  ask: "Selling at",
  last: "Last",
  noOffers: "No offers yet",
  youHave: (u: number) => `You have ${n(u)}`,
  spread: (pct: number) => `spread ${pct.toFixed(0)}%`,
  pick: "Pick a good to see its order book and trade it.",
  book: "Order book",
  emptyBook: (price: string) => `No one trades this good yet. Be the first: an offer near the Reserve price (${price} TIDE) is fair to both sides.`,
  bestAsk: "Buy at best offer",
  bestBid: "Sell at best bid",
  atReserve: "Use Reserve price",
  receive: (v: number, tax: number) => `You receive about ${p2(v)} TIDE after ${tax}% tax`,
  signIn: "Sign in to trade",
  sellAll: (u: number) => `All ${n(u)}`,
  more: "More markets",
  tide: "Tide exchange",
  tideNote: "Buy or sell TIDE",
  realty: "Realty",
  realtyNote: "Land and homes",
  caravan: "Star Caravan",
  caravanNote: "Rare goods",
  farm: "Farms",
  farmNote: "Grow your own",
  heritage: "Heritage Port",
  heritageNote: "Swap old NFTs",
};

export type MarketStrings = typeof en;
const registry: Partial<Record<Language, MarketStrings>> = { en };
export const marketStrings = (lang: Language): MarketStrings => registry[lang] ?? en;
