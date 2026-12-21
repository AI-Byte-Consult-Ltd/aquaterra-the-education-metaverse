import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const it: QuestsStrings = {
  tide,
  title: "Missioni di NICS AI",
  short: "Missioni",
  backToWorld: "Torna al mondo",
  intro:
    "Ogni giorno a mezzanotte UTC NICS AI, la mente della città, guarda cosa è successo ad AquaTerra e scrive nuove missioni: luoghi che pochi visitano, giochi che pochi giocano, decisioni che aspettano i cittadini. Le ricompense vengono dal fondo di NICS AI.",
  signIn: "Accedi per prendere missioni e riscuotere ricompense.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Visita ${q.districtName}`, how: "Vai lì in auto, treno, traghetto o aereo. Anche restare nel quartiere conta." };
      case "play":
        return { title: `Gioca a ${q.title}`, how: `Un'attrazione temporanea di NICS AI in ${q.address}, ${q.districtName}. Vai al lotto e gioca una volta (vinci o perdi).` };
      case "civic":
        return { title: "Di' la tua", how: `${n(q.open)} ${q.open === 1 ? "proposta attende" : "proposte attendono"} nella Comunità. Firma una petizione o vota oggi.` };
      case "ride":
        return { title: `Viaggia in ${({ train: "treno", ferry: "traghetto", plane: "aereo" })[q.mode]}`, how: `Fai almeno un viaggio in ${({ train: "treno", ferry: "traghetto", plane: "aereo" })[q.mode]} oggi.` };
      case "ask":
        return { title: questionOf(q.topic), how: "Un solo tentativo. La risposta è nella pagina della Comunità." };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "Nessuna ricompensa oggi"),
  claim: "Riscuoti",
  claimed: "Riscosso",
  done: "Fatto",
  todo: "Da fare",
  go: "Vai",
  rightAnswer: "Giusto!",
  wrongAnswer: "Non stavolta. Torna domani.",
  paid: (v: number, tax: number) => `+${tide(v - tax)} nel tuo wallet (${tide(tax)} di imposta sul reddito al Tesoro dello Stato)`,
  fundEmpty: "Fatto! Il fondo di NICS AI per oggi è esaurito, quindi questa non paga. Nuove missioni e ricompense domani.",
  fund: "Fondo di NICS AI",
  fundNote: "Alimentato ogni giorno dalla quota di NICS AI degli stipendi statali. Paga missioni e minigiochi.",
  potLeft: "Rimasto per oggi",
  people: "Cittadini premiati oggi",
  resets: (iso: string) => `Nuove missioni tra ${hoursTo(iso)}`,
  tax: (p: number) => `Le ricompense sono reddito: il ${p}% di imposta va al Tesoro dello Stato.`,
  why: "Perché NICS AI ha scelto queste",
  journal: "Diario di NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `Accantonati ${tide(pot)}, pagati ${tide(paid)} a ${n(people)} ${people === 1 ? "cittadino" : "cittadini"}`,
  errors: {
    session: "Accedi di nuovo.",
    quest: "Questa missione non è nella lista di oggi.",
    not_ready: "Non ancora completata.",
    claimed: "Già riscosso.",
    answered: "Hai già risposto oggi.",
    choice: "Scegli una delle risposte.",
    action: "Qualcosa è andato storto.",
    network: "Problema di connessione. Controlla internet e riprova.",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "Quanti cittadini ha AquaTerra?",
    districts: "Quanti quartieri ha la Comunità?",
    council: "Quanti seggi del Consiglio della Prima Luce sono occupati?",
    treasury: "Quanti TIDE ci sono nel Tesoro dello Stato?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
