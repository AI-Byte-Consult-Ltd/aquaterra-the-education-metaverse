import type { StormError } from "./api";
import { bg } from "./strings.bg";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} g ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const it: StormStrings = {
  n,
  span,
  title: "Allerta tempesta",
  short: "Allerta tempesta",
  intro: (days: number) =>
    `Ogni ${days} giorni una tempesta arriva dall'oceano. Tutta la città si prepara insieme: sacchi di sabbia, dighe, fari a piena potenza. Quando passa, la Riserva restituisce a tutti ciò che hanno dato, e di più se la città ha resistito.`,
  heading: (name: string) => `Tempesta ${name}`,
  heads: (d: string) => `diretta verso ${d}`,
  passesIn: (s: string) => `passa tra ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} punti`,
  helpers: (k: number) => `${k} ${k === 1 ? "aiutante" : "aiutanti"}`,
  held: "Obiettivo raggiunto: la città resiste!",
  help: "Come puoi aiutare",
  shift: "Fai un turno",
  shiftDone: "Turno fatto oggi. Torna domani.",
  shiftNote: "Gratis, una volta al giorno.",
  give: "Invia merci",
  giveNote: "Dal tuo deposito. 1 punto per ogni TIDE di prezzo della Riserva; le merci vanno alle scorte dello Stato.",
  fund: "Fondo di difesa",
  fundNote: "TIDE al Tesoro dello Stato, 1 punto per TIDE.",
  emptyStore: "Il tuo deposito è vuoto.",
  units: "Unità",
  amount: "TIDE",
  send: "Invia",
  points: (v: number) => `+${n(v)} punti`,
  rewards: "Ricompense",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `Ciò che dai ti torna dalla Riserva, moltiplicato per il progresso della città (fino al 100%).`,
    `I turni pagano ${n(tide)} TIDE a punto allo stesso modo.`,
    `Se l'obiettivo viene raggiunto: +${n(pct)}% in più, e i tre aiutanti maggiori ricevono altri ${top.map(n).join(" / ")} TIDE.`,
    `Nulla di ciò che hai costruito può essere danneggiato. Un obiettivo mancato significa solo ricompense minori.`,
  ],
  you: (p: number) => `Il tuo aiuto in questa tempesta: ${n(p)} punti`,
  earned: (v: number) => `Guadagnato dalle tempeste: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `Ultima tempesta ${name}: ${n(p)} punti, n. ${place}, ${n(tide)} TIDE`,
  top: "Aiutanti maggiori",
  noTop: "Nessuno ha ancora aiutato. Sii il primo.",
  past: "Tempeste passate",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "resistito",
  missedShort: "resistito in parte",
  paid: (v: number) => `${n(v)} TIDE pagati`,
  weathered: (k: number) => `Tempeste superate: ${k}`,
  signIn: "Accedi per aiutare",
  toast: { added: (p: number) => `+${n(p)} punti per la città` },
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Non trovato.",
    insufficient: "TIDE liberi insufficienti.",
    units: "Quante?",
    nothing: "Merci insufficienti nel tuo deposito.",
    shift_done: "Hai già fatto un turno oggi.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<StormError, string>,
};
