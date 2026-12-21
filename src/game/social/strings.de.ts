import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "jetzt" : s < 3600 ? `${Math.floor(s / 60)} Min.` : s < 86400 ? `${Math.floor(s / 3600)} Std.` : `${Math.floor(s / 86400)} T`;
};

export const de: SocialStrings = {
  n,
  ago,
  title: "Stadtplatz",
  short: "Stadtplatz",
  intro:
    "Triff deine Nachbarn. Rede im Stadtchat oder im Raum deines Bezirks, besuche Grundstücke und unterschreibe in ihren Gästebüchern, und like die Orte, die du magst.",
  tabs: { chat: "Chat", visit: "Besuchen & unterschreiben", mine: "Mein Gästebuch" } as Record<string, string>,
  city: "Ganze Stadt",
  district: (d: string) => d,
  placeholder: "Sag etwas Nettes…",
  send: "Senden",
  noMessages: "Noch keine Nachrichten. Fang das Gespräch an.",
  report: "Melden",
  reported: "Gemeldet",
  remove: "Löschen",
  chatRules: (max: number) => `Nur Text, bis zu ${max} Zeichen, keine Links. Drei Meldungen blenden eine Nachricht aus.`,
  visitIntro: (tide: number, per: number) =>
    `Besuche Grundstücke in deinem Bezirk und unterschreibe in ihren Gästebüchern: Der Besitzer bekommt für jede Unterschrift ${n(tide)} TIDE aus der Reserve. Bis zu ${per} Unterschriften am Tag.`,
  signsToday: (k: number, max: number) => `${k}/${max} heute unterschrieben`,
  notePh: "Hinterlass eine Notiz",
  sign: "Unterschreiben",
  signed: "Heute unterschrieben",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} Besuche`,
  owner: (o: string) => `von ${o}`,
  popular: "Beliebteste Grundstücke",
  noPopular: "Noch keine Likes.",
  nothingToVisit: "Hier gibt es noch keine Nachbargrundstücke zu besuchen.",
  mineIntro: (v: number, l: number) => `${n(v)} Besucher · ${n(l)} Likes auf deinen Grundstücken`,
  noGuests: "Noch hat niemand in deinen Gästebüchern unterschrieben.",
  myPlots: "Deine Grundstücke",
  signIn: "Melde dich an, um mitzumachen",
  toast: { signed: "Unterschrieben. Der Besitzer wird es sehen.", liked: "Gefällt dir", unliked: "Like entfernt", reported: "Danke, gemeldet." },
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Nicht gefunden.",
    own: "Das ist dein eigenes Grundstück.",
    limit: "Heute keine Unterschriften mehr.",
    link: "Links sind nicht erlaubt.",
    empty: "Schreib zuerst etwas.",
    slow: "Etwas langsamer, bitte.",
    signed: "Du hast heute schon unterschrieben.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<SocialError, string>,
};
