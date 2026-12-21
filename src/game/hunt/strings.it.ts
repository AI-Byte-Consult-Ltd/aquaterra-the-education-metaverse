import type { HuntError, Heat } from "./api";
import { bg } from "./strings.bg";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} min` : m ? `${m}m ${s % 60}s` : `${s % 60}s`;
};

export const it: HuntStrings = {
  n,
  dur,
  title: "Caccia al tesoro di NICS",
  short: "Caccia al tesoro",
  intro:
    "NICS ha nascosto un tesoro in un lotto della città. Compra un biglietto, vai nel quartiere e scava. Ogni scavo ti dice quanto sei vicino e indica la direzione. Il primo che lo dissotterra prende l'intero montepremi e una rara reliquia NICS per il Museo del Mare.",
  signIn: "Accedi per partecipare alla caccia",
  hiddenIn: "Il tesoro è nascosto in",
  prize: "Premio",
  pool: (pool: number, base: number) => `${n(pool)} dai biglietti + ${n(base)} dalla Riserva`,
  endsIn: (s: string) => `Termina tra ${s}`,
  nextIn: (s: string) => `Prossima caccia tra ${s}`,
  hunters: (h: number, d: number) => `${h} ${h === 1 ? "cacciatore" : "cacciatori"} · ${d} ${d === 1 ? "scavo" : "scavi"}`,
  ticket: (price: number, digs: number) => `Compra un biglietto · ${n(price)} TIDE · ${digs} scavi`,
  tickets: (have: number, max: number) => `Biglietti ${have}/${max}`,
  digsLeft: (d: number) => `${d === 1 ? "Resta 1 scavo" : `Restano ${d} scavi`}`,
  free: (v: number) => `${n(v)} TIDE liberi`,
  youAreIn: (d: string) => `Ti trovi a ${d}`,
  away: (d: string) => `Vai a ${d} per scavare`,
  goThere: "Vai lì sulla mappa",
  tapPlot: "Tocca un lotto sulla mappa per scegliere dove scavare.",
  dig: "Scava qui",
  plotNo: (id: number) => `Lotto #${id}`,
  heat: { found: "Tesoro!", hot: "Caldo", warm: "Tiepido", cool: "Fresco", cold: "Freddo" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "a nord", ne: "a nord-est", e: "a est", se: "a sud-est", s: "a sud", sw: "a sud-ovest", w: "a ovest", nw: "a nord-ovest", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: vai ${dir}` : heat),
  foundToast: (prize: number) => `Hai trovato il tesoro di NICS! +${n(prize)} TIDE`,
  relic: (name: string) => `e una reliquia NICS: ${name}`,
  ticketToast: "Biglietto acquistato. In bocca al lupo!",
  wonBy: (name: string) => `Trovato da ${name}`,
  notFound: "Stavolta nessuno l'ha trovato. Il montepremi passa alla prossima caccia.",
  legend: "I tuoi scavi",
  others: "Scavati da altri cacciatori",
  winnersTitle: "Scopritori di tesori",
  noWinners: "Nessun tesoro trovato finora. Sii il primo.",
  yourWins: (w: number) => `Hai trovato ${w} ${w === 1 ? "tesoro" : "tesori"}`,
  rulesTitle: "Come funziona",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `Un biglietto costa ${n(r.ticket)} TIDE e dà ${r.digs} scavi. Fino a ${r.maxTickets} biglietti per caccia. Il denaro dei biglietti va al montepremi.`,
    "Puoi scavare solo nel quartiere in cui ti trovi. Vai prima lì.",
    "Caldo è vicinissimo, tiepido è vicino, fresco è lontano, freddo è molto lontano. La freccia indica il tesoro. Il nord è in alto.",
    `Chi lo trova vince il montepremi più ${n(r.base)} TIDE dalla Riserva e una rara reliquia NICS. Una caccia dura ${r.hours} ore; se nessuno trova il tesoro, il montepremi passa alla caccia successiva.`,
  ],
  relics: { prism: "Prisma di NICS", seed: "Seme di NICS" } as Record<string, string>,
  errors: {
    session: "Accedi di nuovo.",
    closed: "Questa caccia è finita. La prossima inizia presto.",
    limit: "Hai già il numero massimo di biglietti per questa caccia.",
    insufficient: "TIDE liberi insufficienti.",
    not_found: "Scegli un lotto di terra nel quartiere della caccia.",
    away: "Vai prima nel quartiere della caccia.",
    no_digs: "Nessuno scavo rimasto. Compra un biglietto.",
    dug: "Hai già scavato lì.",
    busy: "Un momento, riprova.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Qualcosa è andato storto.",
    network: "Nessuna connessione con la città. Riprova.",
  } satisfies Record<HuntError, string>,
};
