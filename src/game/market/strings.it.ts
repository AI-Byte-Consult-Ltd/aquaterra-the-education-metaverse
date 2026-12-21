import { bg } from "./strings.bg";
import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const it: MarketStrings = {
  title: "Mercato cittadino",
  backToWorld: "Torna al mondo",
  intro:
    "Tutti i beni di AquaTerra in un solo posto: raccolti, prodotti del mare, risorse, materiali da costruzione e beni artigianali. I residenti fissano i propri prezzi; il prezzo della Riserva è il minimo che la città paga sempre.",
  stats: (goods: number, live: number, traded: number) => `${n(goods)} beni · ${n(live)} con ordini aperti · ${n(traded)} unità scambiate in 24 h`,
  all: "Tutti",
  search: "Cerca un bene",
  nothing: "Nessun risultato.",
  reserve: "Riserva",
  bid: "Compra a",
  ask: "Vende a",
  last: "Ultimo",
  noOffers: "Ancora nessuna offerta",
  youHave: (u: number) => `Ne hai ${n(u)}`,
  spread: (pct: number) => `spread ${pct.toFixed(0)}%`,
  pick: "Scegli un bene per vederne il libro ordini e scambiarlo.",
  book: "Libro ordini",
  emptyBook: (price: string) => `Nessuno scambia ancora questo bene. Sii il primo: un'offerta vicina al prezzo della Riserva (${price} TIDE) è giusta per entrambe le parti.`,
  bestAsk: "Compra alla migliore offerta",
  bestBid: "Vendi alla migliore domanda",
  atReserve: "Usa il prezzo della Riserva",
  receive: (v: number, tax: number) => `Ricevi circa ${p2(v)} TIDE dopo il ${tax}% di tasse`,
  signIn: "Accedi per scambiare",
  sellAll: (u: number) => `Tutte le ${n(u)}`,
  more: "Altri mercati",
  tide: "Cambio Tide",
  tideNote: "Compra o vendi TIDE",
  realty: "Immobiliare",
  realtyNote: "Terreni e case",
  caravan: "Carovana Stellare",
  caravanNote: "Beni rari",
  farm: "Fattorie",
  farmNote: "Coltiva da te",
  heritage: "Porto del Patrimonio",
  heritageNote: "Scambia vecchi NFT",
};
