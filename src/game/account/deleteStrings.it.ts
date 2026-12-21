import { bg } from "./deleteStrings.bg";
import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const it: DeleteStrings = {
  back: "AquaTerra World",
  title: "Elimina il tuo account AquaTerra World",
  intro: "AquaTerra World di AI Byte Consult Ltd. Puoi eliminare il tuo account qui, nell'app o in qualsiasi browser. L'eliminazione è immediata e non si può annullare.",
  deletedTitle: "Eliminato subito",
  deleted: [
    "Il tuo indirizzo email, i codici di accesso e le sessioni.",
    "Il tuo nome da cittadino, il @nome e l'avatar.",
    "Gli indirizzi dei wallet crypto collegati.",
    "Le tue conversazioni con NICS AI e il tuo consenso, le tue idee e il tuo sostegno alle idee.",
    "I tuoi avvisi, la presenza e la posizione sulla mappa.",
  ],
  keptTitle: "Cosa resta",
  kept: [
    "Ciò che hai costruito resta nel mondo (terreni, edifici, fattorie, strade, Tide): passa a un registro anonimo di \"ex residente\" a cui nessuno può accedere e che non ha alcun legame con te.",
    "I registri dei pagamenti e dei Tide (importo, ora, riferimento del pagamento) sono conservati senza la tua email, come richiede la legge contabile e per prevenire frodi. Revolut, Microsoft e Google conservano i propri registri di pagamento secondo le proprie regole.",
  ],
  again: "Se in seguito accedi di nuovo con la stessa email, inizi un nuovo account vuoto. I Tide e i terreni dell'account eliminato non possono essere ripristinati.",
  errSession: "La sessione è scaduta. Accedi di nuovo.",
  errFounder: `L'account del Fondatore non può essere eliminato qui. Scrivi a ${MAIL}.`,
  errOther: `Qualcosa è andato storto. Riprova o scrivi a ${MAIL}.`,
  done: "Il tuo account è stato eliminato.",
  home: "Torna ad AquaTerra World",
  signInFirst: "Per confermare che sei tu, accedi prima con l'email dell'account. Ti inviamo un codice monouso.",
  signIn: "Accedi per eliminare",
  noAccess: `Non hai più accesso a quella email? Scrivi a ${MAIL} e ti aiuteremo.`,
  signedAs: "Accesso effettuato come",
  typeTo: ["Scrivi", "per confermare."] as [string, string],
  button: "Elimina il mio account",
  more: ["Maggiori informazioni nella nostra", "informativa sulla privacy", "."] as [string, string, string],
};
