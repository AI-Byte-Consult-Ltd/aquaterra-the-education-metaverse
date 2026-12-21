import { bg } from "./strings.bg";
import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} g ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const it: CensusStrings = {
  n,
  span,
  title: "Classifica dei quartieri",
  short: "Classifica dei quartieri",
  intro:
    "Qual è il quartiere più vivo? Ogni casa su un lotto con proprietario porta abitanti, ogni fattoria e stabilimento porta lavoro. Ogni settimana il censimento registra la classifica: i proprietari terrieri del primo quartiere e di quello che è salito di più si dividono un premio dalla Riserva.",
  census: (k: number) => `Censimento n. ${k}`,
  nextIn: (s: string) => `Prossimo censimento tra ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE al primo quartiere · 🚀 ${n(rising)} TIDE alla salita più grande`,
  lastAwards: "Ultimo censimento",
  award: { top: "Primo posto", rising: "Salita più grande" } as Record<string, string>,
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE a ${owners} ${owners === 1 ? "proprietario" : "proprietari"}`,
  youWon: (all: number, last: number) => `Hai guadagnato ${n(all)} TIDE dai censimenti${last ? ` (${n(last)} l'ultima volta)` : ""}`,
  people: "abitanti",
  jobs: "posti di lavoro",
  owners: "proprietari",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} lotti con proprietario`,
  mine: (k: number) => `Ne possiedi ${k}`,
  levels: ["Frontiera", "Insediamento", "Cittadina", "Città", "Metropoli"],
  onlyMine: "I miei quartieri",
  all: "Tutti i quartieri",
  empty: "Aiuta il tuo quartiere a salire: costruisci case, avvia fattorie e stabilimenti.",
  toMap: "Trova terreni sulla mappa",
};
