import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const de: MarketStrings = {
  title: "Stadtmarkt",
  backToWorld: "Zurück zur Welt",
  intro:
    "Alle Waren von AquaTerra an einem Ort: Ernte, Meeresfrüchte, Rohstoffe, Baumaterialien und hergestellte Waren. Die Bewohner legen ihre eigenen Preise fest; der Reservepreis ist der Mindestpreis, den die Stadt immer zahlt.",
  stats: (goods: number, live: number, traded: number) => `${n(goods)} Waren · ${n(live)} mit offenen Aufträgen · ${n(traded)} Einheiten in 24 Std. gehandelt`,
  all: "Alle",
  search: "Ware suchen",
  nothing: "Keine Treffer.",
  reserve: "Reserve",
  bid: "Kauf zu",
  ask: "Verkauf zu",
  last: "Zuletzt",
  noOffers: "Noch keine Angebote",
  youHave: (u: number) => `Du hast ${n(u)}`,
  spread: (pct: number) => `Spanne ${pct.toFixed(0)}%`,
  pick: "Wähle eine Ware, um ihr Orderbuch zu sehen und sie zu handeln.",
  book: "Orderbuch",
  emptyBook: (price: string) => `Noch handelt niemand diese Ware. Sei der Erste: Ein Angebot nahe dem Reservepreis (${price} TIDE) ist für beide Seiten fair.`,
  bestAsk: "Zum besten Angebot kaufen",
  bestBid: "Zum besten Gebot verkaufen",
  atReserve: "Reservepreis nehmen",
  receive: (v: number, tax: number) => `Du erhältst etwa ${p2(v)} TIDE nach ${tax}% Steuer`,
  signIn: "Melde dich an, um zu handeln",
  sellAll: (u: number) => `Alle ${n(u)}`,
  more: "Weitere Märkte",
  tide: "Tide-Börse",
  tideNote: "TIDE kaufen oder verkaufen",
  realty: "Immobilien",
  realtyNote: "Land und Häuser",
  caravan: "Sternenkarawane",
  caravanNote: "Seltene Waren",
  farm: "Farmen",
  farmNote: "Selbst anbauen",
  heritage: "Erbe-Hafen",
  heritageNote: "Alte NFTs tauschen",
};
