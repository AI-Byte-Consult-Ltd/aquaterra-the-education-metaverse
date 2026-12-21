import type { LotKind, NamingError } from "./api";
import { bg } from "./strings.bg";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h} h ${m} min` : m ? `${m}m ${x}s` : `${x}s`;
};

export const it: NamingStrings = {
  n,
  span,
  title: "Asta dei nomi",
  short: "Asta dei nomi",
  intro:
    "Metti il tuo nome sulla mappa di AquaTerra World. Ogni giorno alcune strade, isole e porti vanno all'asta per 24 ore. L'offerta più alta vince il diritto di dare al luogo il suo nome onorario, mostrato a ogni residente per sempre. Gli indirizzi non cambiano mai: il tuo nome sta accanto a loro.",
  raised: (v: number) => `${n(v)} TIDE raccolti per il Tesoro dello Stato`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `Ogni lotto dura ${hours} ore. Una nuova offerta deve superare la più alta del ${step}%. Un'offerta negli ultimi ${snipe} minuti aggiunge ${snipe} minuti. Quando qualcuno ti supera, i tuoi TIDE tornano subito. Puoi essere in testa fino a ${lead} lotti alla volta. L'offerta vincente va al Tesoro dello Stato.`,
  kinds: { street: "Strada", island: "Isola", port: "Porto" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "All'asta ora",
  endsIn: (s: string) => `termina tra ${s}`,
  ending: "in chiusura…",
  reserve: (v: number) => `parte da ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`,
  noBids: "Ancora nessuna offerta",
  bids: (k: number) => `${k} ${k === 1 ? "offerta" : "offerte"}`,
  youLead: "Sei in testa",
  bid: "Offri",
  minBid: (v: number) => `min ${n(v)}`,
  showMap: "Mostra sulla mappa",
  free: (v: number, held: number) => `Liberi: ${n(v)} TIDE${held ? ` · in offerte: ${n(held)}` : ""}`,
  buyTide: "Compra TIDE",
  toName: "Hai vinto! Dagli un nome",
  namePh: "Nome onorario (3–28 lettere)",
  save: "Dai il nome",
  hall: "Sala dei nomi",
  hallEmpty: "Ancora nessun nome. I primi si stanno vincendo proprio ora.",
  namedBy: (who: string) => `nominato da ${who}`,
  waiting: (who: string) => `vinto da ${who}, nome in arrivo`,
  clear: "Cancella",
  signIn: "Accedi per fare offerte",
  honor: (name: string, who: string) => `“${name}” · nome onorario di ${who}`,
  toast: {
    bid: (v: number) => `Offerta fatta: ${n(v)} TIDE. In bocca al lupo!`,
    named: (s: string) => `“${s}” è sulla mappa.`,
    cleared: "Nome cancellato.",
  },
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Non trovato.",
    closed: "Questo lotto è chiuso.",
    low: "La tua offerta è sotto il minimo.",
    limit: "Sei già in testa al numero massimo di lotti.",
    insufficient: "TIDE liberi insufficienti.",
    name: "Usa 3–28 lettere, cifre, spazi, - e ' (niente link o marchi).",
    named: "Ha già un nome.",
    taken: "Quel nome è già sulla mappa.",
    forbidden: "Solo il Fondatore può farlo.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<NamingError, string>,
};
