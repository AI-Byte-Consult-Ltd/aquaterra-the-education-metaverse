import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} T ${h} Std.` : h ? `${h} Std. ${m} Min.` : `${m} Min.`;
};

export const de: CensusStrings = {
  n,
  span,
  title: "Bezirksrangliste",
  short: "Bezirksrangliste",
  intro:
    "Welcher Bezirk ist am lebendigsten? Jedes Haus auf einem Grundstück in Besitz bringt Stadtbewohner, jede Farm und jeder Betrieb bringt Arbeitsplätze. Jede Woche hält die Volkszählung die Rangliste fest: Grundbesitzer des ersten Bezirks und des Bezirks, der am meisten aufgestiegen ist, teilen sich einen Preis aus der Reserve.",
  census: (k: number) => `Volkszählung Nr. ${k}`,
  nextIn: (s: string) => `Nächste Volkszählung in ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE für den ersten Bezirk · 🚀 ${n(rising)} TIDE für den größten Aufstieg`,
  lastAwards: "Letzte Volkszählung",
  award: { top: "Erster Platz", rising: "Größter Aufstieg" } as Record<string, string>,
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE an ${owners} ${owners === 1 ? "Grundbesitzer" : "Grundbesitzer"}`,
  youWon: (all: number, last: number) => `Du hast mit Volkszählungen ${n(all)} TIDE verdient${last ? ` (${n(last)} beim letzten Mal)` : ""}`,
  people: "Bewohner",
  jobs: "Arbeitsplätze",
  owners: "Besitzer",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} Grundstücke in Besitz`,
  mine: (k: number) => `Dir gehören ${k}`,
  levels: ["Grenzland", "Siedlung", "Kleinstadt", "Stadt", "Metropole"],
  onlyMine: "Meine Bezirke",
  all: "Alle Bezirke",
  empty: "Hilf deinem Bezirk aufzusteigen: Baue Häuser, gründe Farmen und Betriebe.",
  toMap: "Land auf der Karte finden",
};
