import type { StorageError } from "./api";
import { bg } from "./strings.bg";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const it: StorageStrings = {
  n,
  tab: "Magazzino",
  intro: (free: number, fee: number, wh: number) =>
    `Il tuo deposito tiene ${n(free)} unità gratis. Oltre, la città chiede un affitto: ${fee} TIDE al giorno ogni 1.000 unità in eccesso. Ogni magazzino aggiunge ${n(wh)} unità. Vendi, spedisci o costruisci con ciò che non ti serve.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} unità`,
  rent: (r: number) => (r > 0 ? `Affitto attuale: ${n(r)} TIDE al giorno` : "Nessun affitto: tutto ci sta"),
  over: (u: number) => `${n(u)} unità oltre il tuo spazio`,
  warehouses: (k: number, max: number) => `Magazzini: ${k} / ${max}`,
  build: (p: number) => `Costruisci un magazzino · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `Affitto pagato finora: ${n(t)} TIDE${g > 0 ? ` + merci per ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "Quando i TIDE liberi non coprono l'affitto, il resto viene pagato con le merci della tua scorta più grande (vanno al deposito dello Stato).",
  goods: "Nel tuo deposito",
  empty: "Il tuo deposito è vuoto.",
  signIn: "Accedi per vedere il tuo deposito",
  built: "Magazzino costruito: più spazio.",
  errors: {
    session: "Accedi di nuovo.",
    limit: "Hai il numero massimo di magazzini consentito.",
    insufficient: "TIDE liberi insufficienti.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<StorageError, string>,
};
