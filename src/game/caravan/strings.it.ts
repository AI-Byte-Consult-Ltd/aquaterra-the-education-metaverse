import type { CaravanError } from "./api";
import { bg } from "./strings.bg";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("it", { hour: "2-digit", minute: "2-digit" });

export const it: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Carovana Stellare",
  short: "Carovana",
  merchant: "Zahir al-Najm",
  epithet: "mercante delle Stelle d'Ambra",
  intro:
    "Da un mondo oltre le stelle, il mercante Zahir al-Najm porta la sua carovana attraverso la Porta delle Stelle alcune volte al giorno. Compra raccolti, pescato degli allevamenti marini, risorse, materiali e beni dell'Orbita, e paga bene ciò di cui il suo mondo ha bisogno. Dalle sue stive vende lotti rari che potresti non trovare al Mercato cittadino. Resta solo per poco.",
  here: (leaves: number) => `Zahir è a First Light City · riparte tra ${span(leaves)}`,
  away: (next: number, at: number) => `La carovana è oltre le stelle · prossimo arrivo tra ${span(next)} (${clock(at)})`,
  banner: (leaves: number) => `La Carovana Stellare è in città · restano ${span(leaves)}`,
  bannerSoon: (next: number) => `La Carovana Stellare arriva tra ${span(next)}`,
  visit: "Visita la carovana",
  showOnMap: "Mostra sulla mappa",
  schedule: "Arrivi di oggi, nel tuo orario",
  stays: (m: number) => `Resta ${m} minuti ogni volta.`,
  greeting: [
    "Pace sul tuo raccolto, amico. I miei cammelli hanno attraversato sette cieli per merci come le tue.",
    "Ah, un mercante della Prima Luce! Mostrami il tuo deposito e ti mostrerò il prezzo delle stelle.",
    "Nel mio mondo il tuo grano è oro e il tuo acciaio è canto. Vieni, commerciamo.",
  ],
  farewell: "Le mie lanterne sono riposte. Alla prossima rotazione delle stelle.",
  buys: "Compra",
  buysHint: "Le merci che il suo mondo desidera di più valgono un sovrapprezzo. Paga dalla Riserva di AquaTerra.",
  sells: "Vende",
  sellsHint: "Lotti rari dalle sue stive. Solo fino a esaurimento.",
  wanted: "Richiesto",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% rispetto alla Riserva` : `${pct}% rispetto alla Riserva`),
  youHave: (u: number) => `Ne hai ${n(u)}`,
  wantsLeft: (u: number) => `Ne prende ancora ${n(u)}`,
  stockLeft: (u: number) => `${n(u)} nelle sue stive`,
  soldOut: "Esaurito",
  full: "Ne ha abbastanza",
  sell: "Vendi",
  buy: "Compra",
  all: "Tutto",
  purse: (got: number, cap: number) => `In questa visita può pagarti ancora ${tide(Math.max(0, cap - got))} (su ${tide(cap)}).`,
  purseCap: (u: number) => `Con ciò che resta della sua borsa in questa visita ne prende al massimo ${n(u)}.`,
  taxNote: (pct: number) => `Il ${pct}% di ogni vendita a lui e il ${pct}% di dazio su ogni acquisto vanno al Tesoro dello Stato.`,
  free: (v: number) => `Tide liberi: ${tide(v)}`,
  signIn: "Accedi per commerciare con il mercante.",
  storehouse: "Il tuo deposito",
  emptyStore: "Il tuo deposito è vuoto. Prima raccogli da un campo o avvia un'azienda.",
  deals: "I tuoi affari con la carovana",
  noDeals: "Ancora nessun affare.",
  dealSell: (q: number, g: string, net: number) => `Vendute ${n(q)} ${g} · ricevuti ${tide(net)}`,
  dealBuy: (q: number, g: string, cost: number) => `Comprate ${n(q)} ${g} · pagati ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `Vendute ${n(q)} ${g} per ${tide(net)} (tassa ${tide(tax)} al Tesoro dello Stato)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `Comprate ${n(q)} ${g} per ${tide(cost)} + ${tide(tax)} di dazio`,
  traders: (k: number) => `${n(k)} ${k === 1 ? "residente ha" : "residenti hanno"} commerciato con lui in questa visita`,
  farm: "Fattorie e mercato",
  errors: {
    session: "Accedi di nuovo.",
    away: "La carovana è ripartita. Torna al prossimo arrivo.",
    good: "Non commercia questo.",
    units: "Controlla il numero di unità.",
    nothing: "Non ne hai abbastanza nel deposito.",
    demand: "In questa visita ha già comprato tutto ciò che voleva di questo bene.",
    purse: "In questa visita ti ha già pagato tutto ciò che poteva.",
    too_little: "Troppo poco per valere un TIDE intero.",
    not_sold: "In questa visita non vende questo bene.",
    stock: "Esaurito.",
    insufficient: "Tide liberi insufficienti (i Tide di benvenuto sono solo per i terreni).",
    action: "Qualcosa è andato storto.",
    network: "Nessuna connessione con la carovana. Riprova.",
  } satisfies Record<CaravanError, string>,
};
