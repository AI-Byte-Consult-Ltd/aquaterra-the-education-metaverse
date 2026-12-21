import type { HandleError } from "./api";
import { bg } from "./strings.bg";
import type { HandleStrings } from "./strings";

export const it: HandleStrings = {
  label: "Il tuo @nome",
  hint: "Unico, lettere latine, cifre e _ (3–20). I residenti ti inviano Tide con questo.",
  pickTitle: "Scegli il tuo @nome",
  pickIntro: "Il tuo nome può ripetersi, il tuo @nome no. Gli altri residenti ti trovano e ti inviano Tide con questo.",
  suggested: "L'abbiamo creato dal tuo nome. Tienilo o scrivine uno tuo.",
  autoNote: "Creato dal tuo nome. Puoi cambiarlo una volta gratis.",
  nextChange: (date: string) => `Potrai cambiarlo di nuovo il ${date}.`,
  checking: "Verifica…",
  free: (h: string) => `@${h} è libero`,
  save: "Salva",
  saved: "Salvato",
  keep: "Tieni e continua",
  changed: (h: string) => `Ora il tuo nome è @${h}`,
  searchHint: "Scrivi un @nome o un nome",
  noMatches: "Nessun residente trovato",
  errors: {
    session: "La sessione è scaduta. Accedi di nuovo.",
    format: "Usa 3–20 lettere latine, cifre o _ (niente _ agli estremi).",
    reserved: "Questo nome è riservato.",
    taken: "Questo nome è già preso. Provane un altro.",
    too_soon: "Hai cambiato nome di recente. Attendi un po'.",
    network: "Problema di connessione. Controlla internet e riprova.",
  } satisfies Record<HandleError, string>,
};
