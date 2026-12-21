import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} Std. ${m} Min.` : `${m} Min.`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("de", { hour: "2-digit", minute: "2-digit" });

export const de: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Sternenkarawane",
  short: "Karawane",
  merchant: "Zahir al-Najm",
  epithet: "Händler der Bernsteinsterne",
  intro:
    "Aus einer Welt jenseits der Sterne führt der Händler Zahir al-Najm seine Karawane einige Male am Tag durch das Sternentor. Er kauft Ernte, Fänge aus Meeresfarmen, Rohstoffe, Materialien und Orbit-Waren und zahlt gut für das, was seine Welt braucht. Aus seinen Laderäumen verkauft er seltene Posten, die du auf dem Stadtmarkt vielleicht nicht findest. Er bleibt nur kurz.",
  here: (leaves: number) => `Zahir ist in First Light City · reist ab in ${span(leaves)}`,
  away: (next: number, at: number) => `Die Karawane ist jenseits der Sterne · nächste Ankunft in ${span(next)} (${clock(at)})`,
  banner: (leaves: number) => `Die Sternenkarawane ist in der Stadt · noch ${span(leaves)}`,
  bannerSoon: (next: number) => `Die Sternenkarawane kommt in ${span(next)}`,
  visit: "Karawane besuchen",
  showOnMap: "Auf der Karte zeigen",
  schedule: "Ankünfte heute, deine Zeit",
  stays: (m: number) => `Er bleibt jedes Mal ${m} Minuten.`,
  greeting: [
    "Friede deiner Ernte, Freund. Meine Kamele haben sieben Himmel durchquert für Waren wie deine.",
    "Ah, ein Händler aus First Light! Zeig mir dein Lager, und ich zeige dir den Preis der Sterne.",
    "In meiner Welt ist dein Weizen Gold und dein Stahl Gesang. Komm, lass uns handeln.",
  ],
  farewell: "Meine Laternen sind gepackt. Bis sich die Sterne wieder drehen.",
  buys: "Er kauft",
  buysHint: "Die Waren, die seine Welt am meisten will, bringen einen Aufschlag. Er zahlt aus der AquaTerra-Reserve.",
  sells: "Er verkauft",
  sellsHint: "Seltene Posten aus seinen Laderäumen. Nur solange der Vorrat reicht.",
  wanted: "Gesucht",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% ggü. Reserve` : `${pct}% ggü. Reserve`),
  youHave: (u: number) => `Du hast ${n(u)}`,
  wantsLeft: (u: number) => `Nimmt noch ${n(u)}`,
  stockLeft: (u: number) => `${n(u)} in seinen Laderäumen`,
  soldOut: "Ausverkauft",
  full: "Er hat genug",
  sell: "Verkaufen",
  buy: "Kaufen",
  all: "Alle",
  purse: (got: number, cap: number) => `Er kann dir bei diesem Besuch noch ${tide(Math.max(0, cap - got))} zahlen (von ${tide(cap)}).`,
  purseCap: (u: number) => `Mit dem Rest seiner Börse nimmt er bei diesem Besuch höchstens ${n(u)}.`,
  taxNote: (pct: number) => `${pct}% jedes Verkaufs an ihn und ${pct}% Einfuhrzoll auf jeden Kauf gehen an die Staatskasse.`,
  free: (v: number) => `Freie Tide: ${tide(v)}`,
  signIn: "Melde dich an, um mit dem Händler zu handeln.",
  storehouse: "Dein Lager",
  emptyStore: "Dein Lager ist leer. Ernte zuerst ein Feld oder betreibe eine Firma.",
  deals: "Deine Geschäfte mit der Karawane",
  noDeals: "Noch keine Geschäfte.",
  dealSell: (q: number, g: string, net: number) => `${n(q)} ${g} verkauft · ${tide(net)} erhalten`,
  dealBuy: (q: number, g: string, cost: number) => `${n(q)} ${g} gekauft · ${tide(cost)} bezahlt`,
  soldToast: (q: number, g: string, net: number, tax: number) => `${n(q)} ${g} für ${tide(net)} verkauft (Steuer ${tide(tax)} an die Staatskasse)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `${n(q)} ${g} für ${tide(cost)} + ${tide(tax)} Einfuhrzoll gekauft`,
  traders: (k: number) => `${n(k)} ${k === 1 ? "Bewohner hat" : "Bewohner haben"} bei diesem Besuch mit ihm gehandelt`,
  farm: "Farmen und Markt",
  errors: {
    session: "Bitte melde dich erneut an.",
    away: "Die Karawane ist abgereist. Komm zur nächsten Ankunft wieder.",
    good: "Damit handelt er nicht.",
    units: "Prüfe die Anzahl der Einheiten.",
    nothing: "Nicht genug in deinem Lager.",
    demand: "Er hat bei diesem Besuch alles gekauft, was er von dieser Ware will.",
    purse: "Er hat dir bei diesem Besuch alles gezahlt, was er kann.",
    too_little: "Zu wenig, um eine ganze TIDE wert zu sein.",
    not_sold: "Diese Ware verkauft er bei diesem Besuch nicht.",
    stock: "Ausverkauft.",
    insufficient: "Nicht genug freie Tide (Willkommens-Tide sind nur für Land).",
    action: "Etwas ist schiefgelaufen.",
    network: "Keine Verbindung zur Karawane. Versuch es erneut.",
  },
};
