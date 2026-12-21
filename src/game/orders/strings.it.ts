import type { OrderError } from "./api";
import { bg } from "./strings.bg";
import type { OrderStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const it: OrderStrings = {
  n,
  tide,
  title: "Ordini della città",
  short: "Ordini",
  backToWorld: "Torna al mondo",
  intro:
    "Ogni giorno NICS AI guarda di cosa ha bisogno la città e pubblica ordini: raccolti per una festa, mattoni per un ponte, pesce per il mercato del porto. Consegna dal tuo deposito e la città paga più della Riserva. Gli ordini terminano a mezzanotte UTC, completati o no.",
  nics: "NICS AI, urbanista",
  today: "Ordini di oggi",
  none: "Nessun ordine oggi.",
  endsIn: (h: number, m: number) => `Nuovi ordini tra ${h} h ${m} min`,
  projects: {
    feast: "la festa dei Fondatori", canteen: "le mense scolastiche", foodbank: "il banco alimentare cittadino", festival: "la festa del raccolto",
    fishmarket: "il mercato del pesce del porto", harbourfeast: "la festa del porto",
    bridge: "un nuovo ponte", school: "una nuova scuola", harbour: "i lavori del porto", clinic: "una nuova clinica", library: "la biblioteca cittadina", seawall: "la diga foranea",
    foundry: "la fonderia cittadina", roads: "riparazioni stradali", station: "la nuova stazione", workshop: "le officine cittadine",
  } as Record<string, string>,
  need: (q: number, good: string, project: string) => `${n(q)} ${good} per ${project}`,
  pays: (r: number, p: number, pct: number) => `Paga ${n(r)} TIDE a unità (Riserva ${n(p)}, +${pct - 100}%)`,
  progress: (d: number, q: number, s: number) => `${n(d)} su ${n(q)} consegnate · ${n(s)} ${s === 1 ? "fornitore" : "fornitori"}`,
  filled: "Completato. Grazie!",
  youHave: (h: number) => `Ne hai ${n(h)}`,
  deliver: (u: number, t: number) => `Consegna ${n(u)} per ${tide(t)}`,
  howToGet: "Coltivalo in una fattoria, producilo nell'industria o compralo al mercato.",
  signIn: "Accedi per consegnare alla città.",
  rules: (share: number, cap: number, tax: number) =>
    `Un residente completa al massimo il ${share}% di un ordine e guadagna fino a ${tide(cap)} al giorno dagli ordini. Il pagamento viene dalla Riserva di AquaTerra; il ${tax}% di imposta sul reddito va al Tesoro dello Stato. Le merci consegnate vengono usate dalla città.`,
  earned: (v: number, cap: number) => `Guadagnato oggi dagli ordini: ${tide(v)} su ${tide(cap)}`,
  past: "Ultimi giorni",
  pastRow: (o: number, f: number, u: number, t: number) => `${f} su ${o} completati · ${n(u)} unità · ${tide(t)} pagati`,
  workforce: "Forza lavoro",
  workforceIntro: (base: number) =>
    `Le tue case ospitano residenti NPC, che lavorano nelle tue aziende e fattorie. Con abbastanza persone tutto va a piena velocità; senza nessuno va al ${base}%.`,
  people: "Persone nelle tue case",
  jobs: "Posti di lavoro nelle tue aziende e fattorie",
  output: "Produzione",
  outputNote: (pct: number, people: number, jobs: number) =>
    jobs === 0 ? "Ancora nessun posto di lavoro: avvia un'azienda o semina un campo." : people >= jobs ? `Personale al completo: velocità ${pct}%.` : `Mancano ${n(jobs - people)} ${jobs - people === 1 ? "lavoratore" : "lavoratori"}: velocità ${pct}%. Costruisci case per crescere.`,
  homes: "Case",
  noHomes: "Ancora nessuna casa. Un cottage ospita persone; un grattacielo molte di più.",
  homeKind: (k: string, level: number) => (k === "tower" ? `Grattacielo, ${[0, 10, 30, 60][level] ?? 0} piani` : k === "starter" ? "Casa iniziale" : "Cottage"),
  peopleN: (v: number) => `${n(v)} ${v === 1 ? "persona" : "persone"}`,
  homeTable: (h: { starter: number; cottage: number; tower1: number; tower2: number; tower3: number }) =>
    `Una casa iniziale ospita ${h.starter}, un cottage ${h.cottage}, un grattacielo ${h.tower1} / ${h.tower2} / ${h.tower3} (10 / 30 / 60 piani).`,
  jobTable: "Posti di lavoro per azienda",
  farmJobs: "Campo", seaJobs: "Recinto marino",
  city: (p: number, j: number) => `La città: ${n(p)} residenti NPC, ${n(j)} posti di lavoro`,
  delivered: (u: number, t: number) => `Consegnate ${n(u)}: ${tide(t)} al lordo delle tasse.`,
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Ordine non trovato.",
    expired: "Questo ordine è terminato.",
    filled: "Questo ordine è già completato.",
    share: "Hai consegnato la tua parte di questo ordine. Lasciane un po' agli altri residenti.",
    cap: "Hai raggiunto il limite di oggi per gli ordini della città.",
    nothing: "Non ne hai nel deposito.",
    units: "Numero di unità errato.",
    too_little: "Troppo poco da pagare.",
    action: "Qualcosa è andato storto.",
    network: "Nessuna connessione con l'ufficio cittadino. Riprova.",
  } satisfies Record<OrderError, string>,
};
