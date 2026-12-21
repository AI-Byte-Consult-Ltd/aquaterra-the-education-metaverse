import { bg } from "./strings.bg";
import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const it: RichStrings = {
  tide,
  title: "I residenti più ricchi",
  intro:
    "Tutti i residenti di AquaTerra World, ordinati per patrimonio netto in Tide. Dal registro cittadino in tempo reale: qui nulla è stimato.",
  formula: "Patrimonio netto = TIDE nel wallet + terreni al prezzo pagato + denaro investito negli edifici + trasporti acquistati (stazioni, porti, aeroporti, strade) + deposito in banca − debito bancario aperto.",
  rank: "#",
  resident: "Residente",
  worth: "Patrimonio netto",
  tide_: "TIDE",
  land: "Terreni",
  buildings: "Edifici",
  bank: "Banca",
  unnamed: "Residente senza nome",
  founder: "Fondatore",
  plots: (k: number) => `${n(k)} ${k === 1 ? "lotto" : "lotti"}`,
  houses: (k: number) => `${n(k)} costruiti`,
  debt: (v: number) => `debito ${tide(v)}`,
  transport: (v: number, n: number) => `trasporti ${tide(v)} · ${n} ${n === 1 ? "linea" : "linee"}`,
  deposit: (v: number) => `deposito ${tide(v)}`,
  total: (k: number) => `${n(k)} ${k === 1 ? "residente" : "residenti"} con proprietà`,
  updated: (at: string) => `Aggiornato ${new Date(at).toLocaleString("it", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Nessuno possiede ancora nulla. Sii il primo.",
  error: "Il registro non risponde in questo momento. Riprova tra un minuto.",
  retry: "Riprova",
  join: "Diventa residente",
  join2: "Registrati con la tua email, ricevi 1.000 TIDE e compra il tuo primo lotto.",
  world: "Apri il mondo",
  back: "Torna al mondo",
};
