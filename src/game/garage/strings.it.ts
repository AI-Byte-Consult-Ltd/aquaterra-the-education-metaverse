import type { GarageError } from "./api";
import { bg } from "./strings.bg";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} g ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const it: GarageStrings = {
  n,
  span,
  title: "Garage e rotte",
  short: "Garage e rotte",
  intro:
    "Le tue ruote, vele e ali. Porta merci dal tuo deposito ad altri quartieri e vendile lì con un sovrapprezzo per la distanza, oppure partecipa alla gara di oggi e prenditi il montepremi.",
  tabs: { garage: "Garage", routes: "Rotte commerciali", race: "Gara" } as Record<string, string>,
  vehicle: { scooter: "Scooter", car: "Auto sportiva", truck: "Camion", yacht: "Yacht", jet: "Jet privato" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️" } as Record<string, string>,
  speed: (v: number) => `${n(v)} caselle/h`,
  hold: (v: number) => `stiva ${n(v)} unità`,
  noRace: "niente gare",
  buy: (p: number) => `Compra · ${n(p)} TIDE`,
  owned: "Nel tuo garage",
  routesIntro: (base: number, per: number, max: number, wanted: number) =>
    `Carica merci dal tuo deposito e portale da dove ti trovi a un altro quartiere. Lì si vendono al prezzo della Riserva +${base}%, più l'1% ogni ${per} caselle (fino a +${max}%), e un altro +${wanted}% per le merci che il quartiere vuole oggi.`,
  from: (d: string) => `Da ${d}`,
  needVehicle: "Compra prima un veicolo nel garage.",
  emptyStore: "Il tuo deposito è vuoto. Raccogli da una fattoria o porta a casa una pescata.",
  pickVehicle: "Veicolo",
  pickGood: "Merci",
  pickUnits: "Unità",
  pickTo: "Destinazione",
  wanted: "richiesto oggi",
  premium: (p: number) => `+${p}%`,
  estimate: (v: number, h: number) => `≈ ${v.toFixed(2)} TIDE all'arrivo · ${h.toFixed(1)} h`,
  go: "Invia",
  runs: "In viaggio",
  arrives: (s: string) => `arriva tra ${s}`,
  arrived: "arrivato",
  sold: (v: number) => `venduto per ${n(v)} TIDE`,
  unload: "Scarica e vendi",
  today: (k: number, max: number) => `${k}/${max} viaggi oggi`,
  earned: (v: number) => `Guadagnato con le rotte: ${n(v)} TIDE`,
  raceIntro: (fee: number, bonus: number) =>
    `Una gara al giorno. Iscrivi uno dei tuoi veicoli per ${n(fee)} TIDE; la gara si corre a fine giornata (UTC). Conta la velocità, ma anche la fortuna. Premi: 60% / 25% / 15% del montepremi, e la Riserva aggiunge ${n(bonus)} TIDE per il vincitore.`,
  pool: (v: number) => `Montepremi: ${n(v)} TIDE`,
  startsIn: (s: string) => `Gara tra ${s}`,
  enter: (k: string) => `Iscriviti con ${k}`,
  entered: (k: string) => `Corri con ${k}`,
  runners: "In griglia",
  noRunners: "Nessuno si è ancora iscritto. Sii il primo.",
  last: (d: string) => `Ultima gara · ${d}`,
  won: (v: number) => `Vinto nelle gare: ${n(v)} TIDE`,
  signIn: "Accedi per guidare",
  toast: {
    bought: "Il veicolo è nel tuo garage.",
    started: (h: number) => `In viaggio · ${h.toFixed(1)} h`,
    delivered: (k: number, v: number) => `${k} ${k === 1 ? "consegna venduta" : "consegne vendute"} per ${n(v)} TIDE`,
    entered: "Sei in griglia. In bocca al lupo!",
  },
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Non trovato.",
    owned: "Ce l'hai già.",
    insufficient: "TIDE liberi insufficienti.",
    no_vehicle: "Ti serve prima quel veicolo.",
    busy: "Quel veicolo è in viaggio.",
    limit: "Niente più viaggi per oggi.",
    units: "Quante unità?",
    hold: "Non entra nella stiva.",
    nothing: "Merci insufficienti nel tuo deposito.",
    not_ready: "Non è ancora arrivato niente.",
    no_race: "I jet non gareggiano.",
    entered: "Sei già nella gara di oggi.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<GarageError, string>,
};
