import type { RoadsError } from "./api";
import { bg } from "./strings.bg";
import type { RoadsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const pct = (v: number) => `${v.toLocaleString("en", { maximumFractionDigits: 1 })}%`;

export const it: RoadsStrings = {
  tide,
  pct,
  title: "Strade",
  backToWorld: "Torna al mondo",
  intro:
    "Ogni strada tra due quartieri può avere un proprietario. Il proprietario incassa la tariffa di ogni viaggio in auto su di essa, al netto della tassa di viaggio. Le strade si consumano con il tempo e il traffico: tieni la tua in buono stato, o First Light Transit la riparerà a tue spese.",
  company: "First Light Transit",
  companyIntro: "L'azienda statale dei trasporti. Possiede le strade che nessuno ha comprato, incassa i loro pedaggi e fa tutte le riparazioni.",
  companyBalance: "Conto dell'azienda",
  companyRoads: (k: number, sold: number) => `${n(k)} ${k === 1 ? "strada propria" : "strade proprie"}, ${n(sold)} vendute`,
  tolls: "Pedaggi incassati",
  repairsPaid: "Pagato per riparazioni",
  sales: "Vendite di strade",
  rulesTitle: "Come funzionano le strade",
  rules: (l: Required<Record<string, number>>) => [
    `Prezzo: ${tide(l.road_price_base)} più ${tide(l.road_price_per_tile)} per casella di lunghezza. Si compra con TIDE guadagnati mentre ti trovi in uno dei suoi due quartieri, al massimo ${n(l.road_max_per_citizen)} per residente.`,
    `Ogni viaggio in auto: ${pct(l.travel_tax_pct)} di tassa di viaggio al Tesoro dello Stato, il resto al proprietario. Sulla tua strada paghi solo la tassa.`,
    `Usura: ${pct(l.road_decay_day_pct)} al giorno e ${pct(l.road_wear_trip_pct)} a viaggio. Una riparazione completa da 0 a 100% costa il ${pct(l.road_repair_full_pct)} del prezzo, meno in proporzione.`,
    `Sotto il ${pct(l.road_full_income_pct)} il proprietario riceve una quota minore di ogni tariffa, il resto va a First Light Transit.`,
    `Sotto il ${pct(l.road_auto_repair_pct)} First Light Transit ripara la strada a spese del proprietario. Se il proprietario non può pagare, la strada torna allo Stato e il proprietario riceve il ${pct(l.road_takeover_refund_pct)} del prezzo meno la riparazione.`,
    "Questi numeri sono leggi del Consiglio.",
  ],
  roadsHere: "Strade di questo quartiere",
  yoursShort: "tu",
  allRoads: "Tutte le strade e le regole →",
  mine: "Le mie strade",
  all: "Tutte le strade",
  noMine: "Non possiedi ancora nessuna strada.",
  filterForSale: "Solo in vendita",
  length: (d: number) => `${n(d)} caselle`,
  condition: "Stato",
  owner: "Proprietario",
  stateOwned: "First Light Transit",
  price: "Prezzo",
  tripsRevenue: (trips: number, rev: number) => `${n(trips)} viaggi · guadagnati ${tide(rev)}`,
  buy: (p: number) => `Compra per ${tide(p)}`,
  buyHere: "Trovati in uno dei suoi quartieri per comprarla",
  priceAway: (p: number) => `In vendita: ${tide(p)}. Vai in uno dei suoi quartieri per comprarla.`,
  bought: (name: string) => `${name} è tua`,
  repair: (c: number) => `Ripara al 100% per ${tide(c)}`,
  repaired: (c: number) => `Riparata per ${tide(c)}`,
  fullRepair: "In perfetto stato",
  worn: "Usurata: ricevi una quota minore di ogni tariffa",
  critical: "Vicina alla soglia di riparazione",
  spendable: (v: number) => `Puoi spendere ${tide(v)} in strade.`,
  signIn: "Accedi per comprare una strada.",
  errors: {
    session: "La sessione è scaduta. Accedi di nuovo.",
    not_found: "Questa strada non esiste.",
    taken: "Qualcuno possiede già questa strada.",
    not_here: "Vai in uno dei due quartieri della strada per comprarla.",
    road_limit: "Possiedi il numero massimo di strade per un residente.",
    insufficient: "Tide guadagnati insufficienti.",
    not_owner: "Questa non è la tua strada.",
    repaired: "Questa strada non ha bisogno di riparazioni.",
    amount: "Inserisci un numero valido.",
    action: "Richiesta sconosciuta.",
    network: "Problema di connessione. Controlla internet e riprova.",
  } satisfies Record<RoadsError, string>,
};
