import { bg } from "./strings.bg";
import type { FoundersStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const it: FoundersStrings = {
  title: "Cittadini Fondatori",
  short: "Cittadini Fondatori",
  kicker: "100 posti · mai riemessi",
  headline: "Diventa Cittadino Fondatore di AquaTerra World",
  intro:
    "AquaTerra World è un mondo di simulazione vivo creato da un piccolo team indipendente, con una propria IA, NICS, che cresce al suo interno. Solo 100 persone saranno mai i suoi Cittadini Fondatori. Il tuo numero è tuo per sempre e non viene mai rivenduto.",
  gets: (tide: number) => [
    "Un posto numerato, dal n. 1 al n. 100, nell'ordine di arrivo dei pagamenti",
    "Il tuo nome sulla stele commemorativa accanto alla First Light Tower",
    "Un distintivo permanente di Cittadino Fondatore sul tuo profilo",
    `${n(tide)} TIDE per iniziare a costruire, accreditati subito`,
  ],
  honest: "La stele e il distintivo sono in preparazione e arriveranno presto nel gioco. Il tuo posto e il suo numero sono riservati dal momento in cui arriva il pagamento.",
  left: (l: number, s: number) => `Restano ${l} posti su ${s}`,
  soldOut: "Tutti i 100 posti sono occupati. Grazie, fondatori.",
  mine: (k: number) => `Sei il Cittadino Fondatore n. ${k}. Grazie per costruire questo mondo con noi.`,
  payCard: (p: string) => `Paga ${p} con carta`,
  payCrypto: (p: string, c: string) => `Paga ${p} ${c}`,
  signIn: "Accedi per prendere un posto",
  waitingCrypto: "Il tuo ordine crypto è aperto nel wallet: invia lì l'importo esatto e il posto è tuo.",
  toWallet: "Apri il wallet",
  storeNote: "I posti si vendono sul sito: apri aquaterra.aibyteconsult.com/founders nel browser.",
  seatsTitle: "La stele",
  free: "libero",
  failed: "Nessuna connessione con la città. Riprova.",
};
