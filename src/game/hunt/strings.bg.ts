import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} ч ${m} мин` : m ? `${m}m ${s % 60}s` : `${s % 60}s`;
};

export const bg: HuntStrings = {
  n,
  dur,
  title: "Търсене на съкровища NICS",
  short: "Търсене на съкровища",
  intro:
    "NICS е скрил съкровище в един парцел на града. Купете билет, отидете в квартала и копайте. Всяко копаене ви казва колко сте близо и сочи посоката. Първият, който го изрови, взема целия награден фонд и рядка реликва на NICS за Музея на морето.",
  signIn: "Влезте, за да се включите в търсенето",
  hiddenIn: "Съкровището е скрито в",
  prize: "Награда",
  pool: (pool: number, base: number) => `${n(pool)} от билети + ${n(base)} от Резерва`,
  endsIn: (s: string) => `Свършва след ${s}`,
  nextIn: (s: string) => `Следващо търсене след ${s}`,
  hunters: (h: number, d: number) => `${h} ${h === 1 ? "търсач" : "търсачи"} · ${d} ${d === 1 ? "копаене" : "копания"}`,
  ticket: (price: number, digs: number) => `Купи билет · ${n(price)} TIDE · ${digs} копания`,
  tickets: (have: number, max: number) => `Билети ${have}/${max}`,
  digsLeft: (d: number) => `Остават ${d} ${d === 1 ? "копаене" : "копания"}`,
  free: (v: number) => `${n(v)} TIDE свободни`,
  youAreIn: (d: string) => `Намирате се в ${d}`,
  away: (d: string) => `Отидете в ${d}, за да копаете`,
  goThere: "Отиди там на картата",
  tapPlot: "Докоснете парцел на картата, за да изберете къде да копаете.",
  dig: "Копай тук",
  plotNo: (id: number) => `Парцел #${id}`,
  heat: { found: "Съкровище!", hot: "Горещо", warm: "Топло", cool: "Хладно", cold: "Студено" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "на север", ne: "на североизток", e: "на изток", se: "на югоизток", s: "на юг", sw: "на югозапад", w: "на запад", nw: "на северозапад", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: вървете ${dir}` : heat),
  foundToast: (prize: number) => `Намерихте съкровището на NICS! +${n(prize)} TIDE`,
  relic: (name: string) => `и реликва на NICS: ${name}`,
  ticketToast: "Билетът е купен. Успех!",
  wonBy: (name: string) => `Намерено от ${name}`,
  notFound: "Този път никой не го намери. Фондът чака следващото търсене.",
  legend: "Вашите копания",
  others: "Изкопано от други търсачи",
  winnersTitle: "Намерили съкровище",
  noWinners: "Още никой не е намерил съкровище. Бъдете първи.",
  yourWins: (w: number) => `Намерихте ${w} ${w === 1 ? "съкровище" : "съкровища"}`,
  rulesTitle: "Как работи",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `Билетът струва ${n(r.ticket)} TIDE и дава ${r.digs} копания. До ${r.maxTickets} билета на търсене. Парите от билетите отиват в наградния фонд.`,
    "Можете да копаете само в квартала, където се намирате. Първо отидете там.",
    "Горещо е съвсем близо, топло е близо, хладно е далеч, студено е много далеч. Стрелката сочи към съкровището. Северът е нагоре.",
    `Намерилият печели фонда плюс ${n(r.base)} TIDE от Резерва и рядка реликва на NICS. Търсенето трае ${r.hours} часа; ако никой не намери съкровището, фондът преминава към следващото търсене.`,
  ],
  relics: { prism: "Призма на NICS", seed: "Семе на NICS" } as Record<string, string>,
  errors: {
    session: "Моля, влезте отново.",
    closed: "Това търсене приключи. Следващото започва скоро.",
    limit: "Вече имате максималния брой билети за това търсене.",
    insufficient: "Няма достатъчно свободни TIDE.",
    not_found: "Изберете парцел в квартала на търсенето.",
    away: "Първо отидете в квартала на търсенето.",
    no_digs: "Нямате останали копания. Купете билет.",
    dug: "Вече копахте там.",
    busy: "Момент, опитайте отново.",
    treasury_empty: "Резервът в момента е празен.",
    action: "Нещо се обърка.",
    network: "Няма връзка с града. Моля, опитайте отново.",
  } satisfies Record<HuntError, string>,
};
