import type { SocialError } from "./api";
import { bg } from "./strings.bg";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "ora" : s < 3600 ? `${Math.floor(s / 60)} m` : s < 86400 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 86400)} g`;
};

export const it: SocialStrings = {
  n,
  ago,
  title: "Piazza cittadina",
  short: "Piazza cittadina",
  intro:
    "Incontra i tuoi vicini. Parla nella chat cittadina o nella stanza del tuo quartiere, visita i lotti e firma i loro libri degli ospiti, metti mi piace ai posti che ami.",
  tabs: { chat: "Chat", visit: "Visita e firma", mine: "Il mio libro degli ospiti" } as Record<string, string>,
  city: "Tutta la città",
  district: (d: string) => d,
  placeholder: "Scrivi qualcosa di gentile…",
  send: "Invia",
  noMessages: "Ancora nessun messaggio. Inizia la conversazione.",
  report: "Segnala",
  reported: "Segnalato",
  remove: "Elimina",
  chatRules: (max: number) => `Solo testo, fino a ${max} caratteri, niente link. Tre segnalazioni nascondono un messaggio.`,
  visitIntro: (tide: number, per: number) =>
    `Visita i lotti del tuo quartiere e firma i loro libri degli ospiti: il proprietario riceve ${n(tide)} TIDE dalla Riserva per ogni firma. Fino a ${per} firme al giorno.`,
  signsToday: (k: number, max: number) => `${k}/${max} firme oggi`,
  notePh: "Lascia un messaggio",
  sign: "Firma",
  signed: "Firmato oggi",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} visite`,
  owner: (o: string) => `di ${o}`,
  popular: "Lotti con più mi piace",
  noPopular: "Ancora nessun mi piace.",
  nothingToVisit: "Qui non ci sono ancora lotti di vicini da visitare.",
  mineIntro: (v: number, l: number) => `${n(v)} visitatori · ${n(l)} mi piace sui tuoi lotti`,
  noGuests: "Nessuno ha ancora firmato i tuoi libri degli ospiti.",
  myPlots: "I tuoi lotti",
  signIn: "Accedi per partecipare",
  toast: { signed: "Firmato. Il proprietario lo vedrà.", liked: "Mi piace", unliked: "Mi piace rimosso", reported: "Grazie, segnalato." },
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Non trovato.",
    own: "È il tuo lotto.",
    limit: "Niente più firme per oggi.",
    link: "I link non sono ammessi.",
    empty: "Scrivi prima qualcosa.",
    slow: "Rallenta un po'.",
    signed: "L'hai già firmato oggi.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<SocialError, string>,
};
