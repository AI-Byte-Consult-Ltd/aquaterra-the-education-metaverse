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

export const de: ContestStrings = {
  n,
  title: "Saison-Pokal",
  short: "Saison-Pokal",
  kicker: "Kostenlose Teilnahme · die Top 3 gewinnen",
  headline: "Der Pokal der Saison der Gezeiten",
  intro:
    "Der erste Wettbewerb von AquaTerra. Spiel die Saison: Farmen, Fischen, nach Schätzen graben, Reisen, Land kaufen und bebauen. Jede erledigte Saisonmission und jeder tägliche Check-in bringt XP. Am Ende der Saison gewinnen die drei Bewohner mit den meisten XP TIDE und Grundstücke.",
  endsIn: (s: string) => `Endet in ${s}`,
  ended: "Die Saison ist vorbei. Die Gewinner werden innerhalb von 3 Tagen bekannt gegeben.",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} ${plots === 1 ? "Grundstück" : "Grundstücke"}`,
  place: (p: number): string => (p === 1 ? "1. Platz" : p === 2 ? "2. Platz" : "3. Platz"),
  plotNote: (max: number) => `Preisgrundstücke: Der Gewinner wählt ein beliebiges freies Landgrundstück bis ${n(max)} TIDE.`,
  howTitle: "So machst du mit",
  how: [
    "Melde dich an und öffne den Saisonpass. Mach einmal den täglichen Check-in: Du bist dabei.",
    "Erledige Saisonmissionen: Ernten, Fänge, Strandspaziergänge, Grabungen, Reisen, gekaufte Grundstücke, Verkäufe, Museumssets, Schätze.",
    "Check jeden Tag ein: Jeder Check-in bringt XP.",
    "Behalte die Rangliste unten im Blick. Es ist dieselbe Live-Liste wie auf der Saisonpass-Seite.",
  ],
  rulesTitle: "Regeln",
  rules: [
    "Die Teilnahme ist kostenlos. Für Teilnahme oder Gewinn ist kein Kauf nötig.",
    "Punkte = nur Saison-XP. Der Gold-Pass und gekaufte TIDE bringen keine XP; jede Mission ist mit den 1,000 TIDE machbar, die jeder neue Bewohner bekommt.",
    "Gleichstand: Der höhere Karriererang gewinnt, dann der Bewohner, der früher beigetreten ist.",
    "Ein Konto pro Person. Konten des AquaTerra-Teams spielen mit, bekommen aber keinen Preis: Er geht an den nächsten Bewohner. Bots und Mehrfachkonten werden disqualifiziert.",
    "Die Preise kommen innerhalb von 3 Tagen nach Saisonende aus der AquaTerra-Reserve. Preise sind TIDE und Grundstücke im Spiel; eine Barauszahlung gibt es nicht.",
    "Die Gewinner werden im AquaTerra-Newskanal und auf Threads bekannt gegeben.",
    "Google, Apple und Microsoft sind keine Sponsoren dieses Wettbewerbs und nicht daran beteiligt.",
  ],
  leadersTitle: "Live-Rangliste",
  noLeaders: "Noch hat niemand eingecheckt. Sei der Erste.",
  xp: (x: number) => `${n(x)} XP`,
  you: (x: number) => `Deine Punkte: ${n(x)} XP`,
  toSeason: "Saisonpass öffnen",
  toMap: "Land auf der Karte finden",
  toWallet: "TIDE holen",
  plotsTitle: "Warum Land zählt",
  plots:
    "Grundstücke sind das Herz des Spiels. Zwei gekaufte Grundstücke erfüllen eine Saisonmission, jedes Grundstück bringt 1% seines Preises am Tag, und Häuser und Farmen darauf heben deinen Bezirk in der wöchentlichen Bezirksrangliste.",
};
