import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} Std. ${m} Min.` : m ? `${m}m ${s % 60}s` : `${s % 60}s`;
};

export const de: HuntStrings = {
  n,
  dur,
  title: "NICS-Schatzsuche",
  short: "Schatzsuche",
  intro:
    "NICS hat auf einem Grundstück der Stadt einen Schatz versteckt. Kauf ein Ticket, reise in den Bezirk und grab. Jede Grabung verrät dir, wie nah du bist, und zeigt die Richtung. Wer ihn zuerst ausgräbt, bekommt den ganzen Preistopf und ein seltenes NICS-Relikt für das Meeresmuseum.",
  signIn: "Melde dich an, um bei der Suche mitzumachen",
  hiddenIn: "Der Schatz ist versteckt in",
  prize: "Preis",
  pool: (pool: number, base: number) => `${n(pool)} aus Tickets + ${n(base)} aus der Reserve`,
  endsIn: (s: string) => `Endet in ${s}`,
  nextIn: (s: string) => `Nächste Suche in ${s}`,
  hunters: (h: number, d: number) => `${h} ${h === 1 ? "Schatzsucher" : "Schatzsucher"} · ${d} ${d === 1 ? "Grabung" : "Grabungen"}`,
  ticket: (price: number, digs: number) => `Ticket kaufen · ${n(price)} TIDE · ${digs} Grabungen`,
  tickets: (have: number, max: number) => `Tickets ${have}/${max}`,
  digsLeft: (d: number) => `${d} ${d === 1 ? "Grabung" : "Grabungen"} übrig`,
  free: (v: number) => `${n(v)} TIDE frei`,
  youAreIn: (d: string) => `Du bist in ${d}`,
  away: (d: string) => `Reise nach ${d}, um zu graben`,
  goThere: "Auf der Karte hin",
  tapPlot: "Tippe auf der Karte auf ein Grundstück, um zu wählen, wo du gräbst.",
  dig: "Hier graben",
  plotNo: (id: number) => `Grundstück Nr. ${id}`,
  heat: { found: "Schatz!", hot: "Heiß", warm: "Warm", cool: "Kühl", cold: "Kalt" },
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" },
  dirName: { n: "Norden", ne: "Nordosten", e: "Osten", se: "Südosten", s: "Süden", sw: "Südwesten", w: "Westen", nw: "Nordwesten", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: Richtung ${dir}` : heat),
  foundToast: (prize: number) => `Du hast den Schatz von NICS gefunden! +${n(prize)} TIDE`,
  relic: (name: string) => `und ein NICS-Relikt: ${name}`,
  ticketToast: "Ticket gekauft. Viel Glück!",
  wonBy: (name: string) => `Gefunden von ${name}`,
  notFound: "Diesmal hat ihn niemand gefunden. Der Topf wartet auf die nächste Suche.",
  legend: "Deine Grabungen",
  others: "Von anderen gegraben",
  winnersTitle: "Schatzfinder",
  noWinners: "Noch kein Schatz gefunden. Sei der Erste.",
  yourWins: (w: number) => `Du hast ${w} ${w === 1 ? "Schatz" : "Schätze"} gefunden`,
  rulesTitle: "So funktioniert es",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `Ein Ticket kostet ${n(r.ticket)} TIDE und gibt ${r.digs} Grabungen. Bis zu ${r.maxTickets} Tickets pro Suche. Das Ticketgeld geht in den Preistopf.`,
    "Du kannst nur in dem Bezirk graben, in dem du stehst. Reise zuerst dorthin.",
    "Heiß ist sehr nah, warm ist nah, kühl ist weit, kalt ist sehr weit. Der Pfeil zeigt zum Schatz. Norden ist oben.",
    `Der Finder gewinnt den Topf plus ${n(r.base)} TIDE aus der Reserve und ein seltenes NICS-Relikt. Eine Suche dauert ${r.hours} Stunden; findet niemand den Schatz, geht der Topf an die nächste Suche.`,
  ],
  relics: { prism: "NICS-Prisma", seed: "NICS-Samen" } as Record<string, string>,
  errors: {
    session: "Bitte melde dich erneut an.",
    closed: "Diese Suche ist vorbei. Die nächste beginnt bald.",
    limit: "Du hast schon die meisten Tickets für diese Suche.",
    insufficient: "Nicht genug freie TIDE.",
    not_found: "Wähle ein Landgrundstück im Bezirk der Suche.",
    away: "Reise zuerst in den Bezirk der Suche.",
    no_digs: "Keine Grabungen mehr. Kauf ein Ticket.",
    dug: "Dort hast du schon gegraben.",
    busy: "Einen Moment, versuch es erneut.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Etwas ist schiefgelaufen.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  },
};
