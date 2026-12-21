import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h} Std. ${m} Min.` : m ? `${m}m ${x}s` : `${x}s`;
};

export const de: NamingStrings = {
  n,
  span,
  title: "Namensauktion",
  short: "Namensauktion",
  intro:
    "Bring deinen Namen auf die Karte von AquaTerra World. Jeden Tag kommen ein paar Straßen, Inseln und Häfen für 24 Stunden unter den Hammer. Das höchste Gebot gewinnt das Recht, dem Ort seinen Ehrennamen zu geben, für immer für alle Bewohner sichtbar. Adressen ändern sich nie: Dein Name steht daneben.",
  raised: (v: number) => `${n(v)} TIDE für die Staatskasse eingenommen`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `Jedes Los läuft ${hours} Stunden. Ein neues Gebot muss das höchste um ${step}% übertreffen. Ein Gebot in den letzten ${snipe} Minuten verlängert um ${snipe} Minuten. Wenn dich jemand überbietet, bekommst du deine TIDE sofort zurück. Du darfst bei bis zu ${lead} Losen gleichzeitig vorn liegen. Das Siegergebot geht an die Staatskasse.`,
  kinds: { street: "Straße", island: "Insel", port: "Hafen" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "Jetzt unter dem Hammer",
  endsIn: (s: string) => `endet in ${s}`,
  ending: "schließt…",
  reserve: (v: number) => `ab ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`,
  noBids: "Noch keine Gebote",
  bids: (k: number) => `${k} ${k === 1 ? "Gebot" : "Gebote"}`,
  youLead: "Du liegst vorn",
  bid: "Bieten",
  minBid: (v: number) => `min. ${n(v)}`,
  showMap: "Auf der Karte zeigen",
  free: (v: number, held: number) => `Frei: ${n(v)} TIDE${held ? ` · in Geboten: ${n(held)}` : ""}`,
  buyTide: "TIDE kaufen",
  toName: "Gewonnen! Gib ihm einen Namen",
  namePh: "Ehrenname (3–28 Buchstaben)",
  save: "Benennen",
  hall: "Halle der Namen",
  hallEmpty: "Noch keine Namen. Die ersten werden gerade gewonnen.",
  namedBy: (who: string) => `benannt von ${who}`,
  waiting: (who: string) => `gewonnen von ${who}, Name folgt bald`,
  clear: "Entfernen",
  signIn: "Melde dich an, um zu bieten",
  honor: (name: string, who: string) => `„${name}“ · Ehrenname von ${who}`,
  toast: {
    bid: (v: number) => `Gebot abgegeben: ${n(v)} TIDE. Viel Glück!`,
    named: (s: string) => `„${s}“ steht auf der Karte.`,
    cleared: "Name entfernt.",
  },
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Nicht gefunden.",
    closed: "Dieses Los ist geschlossen.",
    low: "Dein Gebot liegt unter dem Minimum.",
    limit: "Du liegst schon bei so vielen Losen vorn, wie du darfst.",
    insufficient: "Nicht genug freie TIDE.",
    name: "Nutze 3–28 Buchstaben, Ziffern, Leerzeichen, - und ' (keine Links oder Markennamen).",
    named: "Es hat schon einen Namen.",
    taken: "Dieser Name steht schon auf der Karte.",
    forbidden: "Nur der Gründer kann das.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<NamingError, string>,
};
