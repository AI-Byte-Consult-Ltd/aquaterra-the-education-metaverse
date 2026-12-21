import type { BondError } from "./api";
import { bg } from "./strings.bg";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} g ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const it: BondStrings = {
  n,
  span,
  title: "Uffici e obbligazioni",
  short: "Uffici e obbligazioni",
  intro:
    "Sostieni i quartieri in cui credi. Presta TIDE a un quartiere con un'obbligazione e riavrai tutto con una cedola, oppure apri lì un ufficio e guadagna ogni giorno dalla vita del quartiere. Più quartieri coprono i tuoi uffici, più forte è la tua rete.",
  tabs: { bonds: "Obbligazioni di quartiere", offices: "Uffici" } as Record<string, string>,
  total: (v: number) => `${n(v)} TIDE a sostegno dei quartieri`,
  bondsIntro: (unit: number, max: number) =>
    `Le obbligazioni sono multipli di ${n(unit)} TIDE, fino a ${n(max)} TIDE alla volta. Il denaro va alla Riserva e costruisce il quartiere; alla scadenza lo riavrai con la cedola. Nessun rimborso anticipato.`,
  district: "Quartiere",
  amount: "Importo, TIDE",
  term: "Durata",
  termOpt: (d: number, r: number) => `${d} giorni · ${r}%`,
  coupon: (v: number) => `cedola ${n(v)} TIDE`,
  buy: "Compra obbligazione",
  mine: "Le tue obbligazioni",
  outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE in obbligazioni`,
  matures: (s: string) => `scade tra ${s}`,
  matured: "scaduta",
  repaid: "rimborsata",
  redeem: "Rimborsa le scadute",
  coupons: (v: number) => `Cedole guadagnate: ${n(v)} TIDE`,
  backed: "Quartieri più sostenuti",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `Un ufficio costa ${n(price)} TIDE, uno per quartiere, ${seats} posti per quartiere. Guadagna ${n(base)} TIDE al giorno più una quota del ${pct}% al giorno delle obbligazioni di quel quartiere (fino a ${n(max)} al giorno). Ogni quartiere in più nella tua rete aggiunge +${net}% a tutti i tuoi uffici (fino a +${netMax}%). Il reddito ti aspetta fino a ${cap} giorni.`,
  myOffices: "I tuoi uffici",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/giorno`,
  pending: (v: number) => `${n(v)} pronti`,
  earned: (v: number) => `Guadagnato dagli uffici: ${n(v)} TIDE`,
  collect: "Riscuoti",
  seats: (k: number, max: number) => `${k}/${max} posti`,
  open: (p: number) => `Apri ufficio · ${n(p)}`,
  yours: "Il tuo ufficio",
  full: "Pieno",
  signIn: "Accedi per investire",
  toast: {
    bought: "Obbligazione acquistata. Il quartiere ti ringrazia.",
    redeemed: (k: number, v: number) => `${k} ${k === 1 ? "obbligazione rimborsata" : "obbligazioni rimborsate"}: ${n(v)} TIDE`,
    opened: "Ufficio aperto. Benvenuto nel quartiere!",
    collected: (v: number) => `Riscossi ${n(v)} TIDE`,
  },
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Non trovato.",
    term: "Scegli 7, 14 o 28 giorni.",
    units: "Usa un multiplo di 100 TIDE.",
    limit: "È più di quanto puoi tenere in obbligazioni.",
    insufficient: "TIDE liberi insufficienti.",
    not_ready: "Ancora niente di pronto.",
    owned: "Hai già un ufficio lì.",
    full: "Tutti i posti in quel quartiere sono occupati.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<BondError, string>,
};
