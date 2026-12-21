import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} T ${h} Std.` : h ? `${h} Std. ${m} Min.` : `${m} Min.`;
};

export const de: BondStrings = {
  n,
  span,
  title: "Büros & Anleihen",
  short: "Büros & Anleihen",
  intro:
    "Unterstütze die Bezirke, an die du glaubst. Leih einem Bezirk mit einer Anleihe TIDE und bekomm sie mit Kupon zurück, oder eröffne dort ein Büro und verdiene jeden Tag am Leben des Bezirks. Je mehr Bezirke deine Büros abdecken, desto stärker dein Netzwerk.",
  tabs: { bonds: "Bezirksanleihen", offices: "Büros" } as Record<string, string>,
  total: (v: number) => `${n(v)} TIDE stützen die Bezirke`,
  bondsIntro: (unit: number, max: number) =>
    `Anleihen gibt es in Vielfachen von ${n(unit)} TIDE, bis zu ${n(max)} TIDE auf einmal. Das Geld geht an die Reserve und baut den Bezirk auf; bei Fälligkeit bekommst du es mit Kupon zurück. Keine vorzeitige Rückzahlung.`,
  district: "Bezirk",
  amount: "Betrag, TIDE",
  term: "Laufzeit",
  termOpt: (d: number, r: number) => `${d} Tage · ${r}%`,
  coupon: (v: number) => `Kupon ${n(v)} TIDE`,
  buy: "Anleihe kaufen",
  mine: "Deine Anleihen",
  outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE in Anleihen`,
  matures: (s: string) => `fällig in ${s}`,
  matured: "fällig",
  repaid: "zurückgezahlt",
  redeem: "Fällige einlösen",
  coupons: (v: number) => `Verdiente Kupons: ${n(v)} TIDE`,
  backed: "Am meisten gestützte Bezirke",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `Ein Büro kostet ${n(price)} TIDE, eines pro Bezirk, ${seats} Plätze pro Bezirk. Es bringt ${n(base)} TIDE am Tag plus einen Anteil von ${pct}% am Tag der Anleihen in diesem Bezirk (bis ${n(max)} am Tag). Jeder weitere Bezirk in deinem Netzwerk fügt allen deinen Büros +${net}% hinzu (bis +${netMax}%). Das Einkommen wartet bis zu ${cap} Tage auf dich.`,
  myOffices: "Deine Büros",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/Tag`,
  pending: (v: number) => `${n(v)} bereit`,
  earned: (v: number) => `Büros haben verdient: ${n(v)} TIDE`,
  collect: "Abholen",
  seats: (k: number, max: number) => `${k}/${max} Plätze`,
  open: (p: number) => `Büro eröffnen · ${n(p)}`,
  yours: "Dein Büro",
  full: "Voll",
  signIn: "Melde dich an, um zu investieren",
  toast: {
    bought: "Anleihe gekauft. Der Bezirk dankt dir.",
    redeemed: (k: number, v: number) => `${k} ${k === 1 ? "Anleihe" : "Anleihen"} zurückgezahlt: ${n(v)} TIDE`,
    opened: "Büro eröffnet. Willkommen im Bezirk!",
    collected: (v: number) => `${n(v)} TIDE abgeholt`,
  },
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Nicht gefunden.",
    term: "Wähle 7, 14 oder 28 Tage.",
    units: "Nutze ein Vielfaches von 100 TIDE.",
    limit: "Das ist mehr, als du in Anleihen halten darfst.",
    insufficient: "Nicht genug freie TIDE.",
    not_ready: "Noch ist nichts bereit.",
    owned: "Du hast dort schon ein Büro.",
    full: "Alle Plätze in diesem Bezirk sind vergeben.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<BondError, string>,
};
