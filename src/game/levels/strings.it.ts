import type { EstateError } from "./api";
import { bg } from "./strings.bg";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const it: EstateStrings = {
  n,
  title: "Proprietà e livelli",
  short: "Proprietà",
  intro: (pct: number, max: number) =>
    `Fai crescere i tuoi edifici, livello dopo livello. Ogni livello aggiunge +${pct}% al reddito giornaliero di un cottage o di un grattacielo, fino al livello ${max}. Anche i quartieri in crescita pagano: gli edifici in una Cittadina, una Città o una Metropoli guadagnano di più. Riempi il tuo quartiere di case e aziende e tutti ci guadagnano.`,
  levelName: ["Standard", "Ristrutturato", "Comfort", "Premium", "Lusso", "Iconico"],
  districtName: ["Frontiera", "Insediamento", "Cittadina", "Città", "Metropoli"],
  kind: { cottage: "Cottage", tower: "Grattacielo" } as Record<string, string>,
  floors: (f: number) => `${f} piani`,
  perDay: (v: number) => `${v.toFixed(1)} TIDE al giorno`,
  base: (v: number) => `base ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE in attesa`,
  up: (p: number) => `Sali di livello · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} materiali da costruzione${have > 0 ? ` (ne hai ${n(have)})` : ""}${depot && need > have ? `, il resto dal Deposito a ${depot.toFixed(2)} l'uno` : ""}`,
  max: "Livello massimo",
  notReady: "Ancora in costruzione",
  none: "Non hai ancora edifici finiti. Costruisci prima un cottage o un grattacielo sul tuo lotto.",
  districts: "Quartieri che pagano un bonus",
  noDistricts: "Nessun quartiere è ancora una Cittadina. Case e aziende fanno crescere un quartiere.",
  bonusTable: (t: number, c: number, m: number) => `Cittadina +${t}% · Città +${c}% · Metropoli +${m}%`,
  score: (s: number) => `punteggio ${n(s)}`,
  signIn: "Accedi per vedere le tue proprietà",
  toast: { up: (l: string) => `Ora ${l}!` },
  errors: {
    session: "Accedi di nuovo.",
    not_owner: "Non è il tuo lotto.",
    no_building: "Lì non c'è nessun edificio.",
    building: "Attendi che sia finito.",
    max_level: "Già al livello massimo.",
    insufficient: "TIDE liberi insufficienti.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<EstateError, string>,
};
