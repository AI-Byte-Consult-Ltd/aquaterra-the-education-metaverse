import { bg } from "./strings.bg";
import type { ContestStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

export const it: ContestStrings = {
  n,
  title: "Coppa di stagione",
  short: "Coppa di stagione",
  kicker: "Partecipazione gratuita · vincono i primi 3",
  headline: "La Coppa della Stagione delle Maree",
  intro:
    "Il primo concorso di AquaTerra. Gioca la stagione: coltiva, pesca, scava tesori, viaggia, compra terreni e costruisci. Ogni missione di stagione completata e ogni check-in giornaliero dà XP. A fine stagione, i tre residenti con più XP vincono TIDE e lotti di terreno.",
  endsIn: (s: string) => `Termina tra ${s}`,
  ended: "La stagione è finita. I vincitori vengono annunciati entro 3 giorni.",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} ${plots === 1 ? "lotto" : "lotti"}`,
  place: (p: number): string => (p === 1 ? "1º posto" : p === 2 ? "2º posto" : "3º posto"),
  plotNote: (max: number) => `Lotti in premio: il vincitore sceglie qualsiasi lotto libero con prezzo fino a ${n(max)} TIDE.`,
  howTitle: "Come partecipare",
  how: [
    "Accedi e apri il Pass stagionale. Fai il check-in giornaliero una volta: sei dentro.",
    "Completa le missioni di stagione: raccolti, pescate, passeggiate sulla riva, scavi, viaggi, lotti acquistati, vendite, collezioni del museo, tesori.",
    "Fai il check-in ogni giorno: ogni check-in aggiunge XP.",
    "Guarda la classifica qui sotto. È la stessa lista in tempo reale della pagina del Pass stagionale.",
  ],
  rulesTitle: "Regole",
  rules: [
    "La partecipazione è gratuita. Non serve alcun acquisto per partecipare o vincere.",
    "Punteggio = solo XP di stagione. Il Pass Oro e i TIDE acquistati non danno XP; ogni missione si può fare con i 1.000 TIDE che riceve ogni nuovo residente.",
    "Parità: vince il grado di Carriera più alto, poi il residente che si è unito prima.",
    "Un account per persona. Gli account del team AquaTerra giocano ma non prendono premi: vanno al residente successivo. Bot e account multipli vengono squalificati.",
    "I premi arrivano dalla Riserva di AquaTerra entro 3 giorni dalla fine della stagione. I premi sono TIDE e lotti nel gioco; non c'è alternativa in denaro.",
    "I vincitori vengono annunciati nel canale notizie di AquaTerra e su Threads.",
    "Google, Apple e Microsoft non sono sponsor di questo concorso e non vi sono coinvolti.",
  ],
  leadersTitle: "Classifica in tempo reale",
  noLeaders: "Nessuno ha ancora fatto il check-in. Sii il primo.",
  xp: (x: number) => `${n(x)} XP`,
  you: (x: number) => `Il tuo punteggio: ${n(x)} XP`,
  toSeason: "Apri il Pass stagionale",
  toMap: "Trova terreni sulla mappa",
  toWallet: "Ottieni TIDE",
  plotsTitle: "Perché la terra conta",
  plots:
    "I lotti sono il cuore del gioco. Due lotti acquistati completano una missione di stagione, ogni lotto guadagna l'1% del suo prezzo al giorno, e case e fattorie sopra fanno salire il tuo quartiere nella Classifica settimanale dei quartieri.",
};
