import type { Language } from "@/i18n/translations";
import type { HuntError, Heat } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s % 60}s`;
};

const en = {
  n,
  dur,
  title: "NICS Treasure Hunt",
  short: "Treasure Hunt",
  intro:
    "NICS has hidden a treasure on one plot of the city. Buy a ticket, travel to the district and dig. Every dig tells you how close you are and points the way. The first to dig it up takes the whole prize pool and a rare NICS relic for the Museum of the Sea.",
  signIn: "Sign in to join the hunt",
  hiddenIn: "The treasure is hidden in",
  prize: "Prize",
  pool: (pool: number, base: number) => `${n(pool)} from tickets + ${n(base)} from the Reserve`,
  endsIn: (s: string) => `Ends in ${s}`,
  nextIn: (s: string) => `Next hunt in ${s}`,
  hunters: (h: number, d: number) => `${h} hunter${h === 1 ? "" : "s"} · ${d} dig${d === 1 ? "" : "s"}`,
  ticket: (price: number, digs: number) => `Buy a ticket · ${n(price)} TIDE · ${digs} digs`,
  tickets: (have: number, max: number) => `Tickets ${have}/${max}`,
  digsLeft: (d: number) => `${d} dig${d === 1 ? "" : "s"} left`,
  free: (v: number) => `${n(v)} TIDE free`,
  youAreIn: (d: string) => `You are in ${d}`,
  away: (d: string) => `Travel to ${d} to dig`,
  goThere: "Go there on the map",
  tapPlot: "Tap a plot on the map to choose where to dig.",
  dig: "Dig here",
  plotNo: (id: number) => `Plot #${id}`,
  heat: { found: "Treasure!", hot: "Hot", warm: "Warm", cool: "Cool", cold: "Cold" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "north", ne: "north-east", e: "east", se: "south-east", s: "south", sw: "south-west", w: "west", nw: "north-west", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: go ${dir}` : heat),
  foundToast: (prize: number) => `You found the treasure of NICS! +${n(prize)} TIDE`,
  relic: (name: string) => `and a NICS relic: ${name}`,
  ticketToast: "Ticket bought. Good luck!",
  wonBy: (name: string) => `Found by ${name}`,
  notFound: "Nobody found it this time. The pool waits for the next hunt.",
  legend: "Your digs",
  others: "Dug by other hunters",
  winnersTitle: "Treasure finders",
  noWinners: "No treasure found yet. Be the first.",
  yourWins: (w: number) => `You found ${w} treasure${w === 1 ? "" : "s"}`,
  rulesTitle: "How it works",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `A ticket costs ${n(r.ticket)} TIDE and gives ${r.digs} digs. Up to ${r.maxTickets} tickets a hunt. Ticket money goes to the prize pool.`,
    "You can only dig in the district where you stand. Travel there first.",
    "Hot is very close, warm is close, cool is far, cold is very far. The arrow points to the treasure. North is up.",
    `The finder wins the pool plus ${n(r.base)} TIDE from the Reserve and a rare NICS relic. A hunt lasts ${r.hours} hours; if nobody finds the treasure, the pool goes to the next hunt.`,
  ],
  relics: { prism: "NICS Prism", seed: "NICS Seed" } as Record<string, string>,
  errors: {
    session: "Please sign in again.",
    closed: "This hunt is over. The next one starts soon.",
    limit: "You already have the most tickets for this hunt.",
    insufficient: "Not enough free TIDE.",
    not_found: "Choose a land plot of the hunt's district.",
    away: "Travel to the hunt's district first.",
    no_digs: "No digs left. Buy a ticket.",
    dug: "You already dug there.",
    busy: "One moment, try again.",
    treasury_empty: "The Reserve is empty right now.",
    action: "Something went wrong.",
    network: "No connection to the city. Please try again.",
  } satisfies Record<HuntError, string>,
};

export type HuntStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, HuntStrings>> = { en };
export const huntStrings = (lang: Language): HuntStrings => registry[lang] ?? en;
