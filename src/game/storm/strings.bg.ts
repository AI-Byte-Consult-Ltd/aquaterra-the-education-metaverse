import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} д ${h} ч` : h ? `${h} ч ${m} мин` : `${m} мин`;
};

export const bg: StormStrings = {
  n,
  span,
  title: "Буреносна стража",
  short: "Буреносна стража",
  intro: (days) =>
    `На всеки ${days} дни от океана идва буря. Целият град се подготвя заедно: чували с пясък, вълноломи, фарове на пълна мощ. Когато отмине, Резервът връща на всички даденото, и повече, ако градът е издържал.`,
  heading: (name) => `Буря ${name}`,
  heads: (d) => `насочва се към ${d}`,
  passesIn: (s) => `отминава след ${s}`,
  progress: (p, t) => `${n(p)} / ${n(t)} точки`,
  helpers: (k) => `${k} ${k === 1 ? "помощник" : "помощници"}`,
  held: "Целта е постигната: градът издържа!",
  help: "Как можеш да помогнеш",
  shift: "Поеми смяна",
  shiftDone: "Смяната за днес е изкарана. Ела утре.",
  shiftNote: "Безплатно, веднъж на ден.",
  give: "Изпрати стоки",
  giveNote: "От склада ти. 1 точка за всеки TIDE от цената на Резерва; стоките отиват в държавния запас.",
  fund: "Фонд за защита",
  fundNote: "TIDE в Държавната хазна, 1 точка за TIDE.",
  emptyStore: "Складът ти е празен.",
  units: "Единици",
  amount: "TIDE",
  send: "Изпрати",
  points: (v) => `+${n(v)} точки`,
  rewards: "Награди",
  rewardList: (pct, tide, top) => [
    `Даденото се връща от Резерва, умножено по напредъка на града (до 100%).`,
    `Смените плащат ${n(tide)} TIDE на точка по същия начин.`,
    `Ако целта е постигната: +${n(pct)}% отгоре, а тримата най-големи помощници получават още ${top.map(n).join(" / ")} TIDE.`,
  ],
  you: (p) => `Твоята помощ при тази буря: ${n(p)} точки`,
  earned: (v) => `Спечелено от бури: ${n(v)} TIDE`,
  last: (name, p, place, tide) => `Последна буря ${name}: ${n(p)} точки, №${place}, ${n(tide)} TIDE`,
  top: "Най-големи помощници",
  noTop: "Още никой не е помогнал. Бъди първият.",
  past: "Минали бури",
  pastRow: (p, t) => `${n(p)} / ${n(t)}`,
  heldShort: "издържа",
  missedShort: "частично издържа",
  paid: (v) => `${n(v)} TIDE изплатени`,
  weathered: (k) => `Преживени бури: ${k}`,
  signIn: "Влез, за да помогнеш",
  toast: { added: (p) => `+${n(p)} точки за града` },
  errors: {
    session: "Моля, влез отново.",
    not_found: "Не е намерено.",
    insufficient: "Няма достатъчно свободни TIDE.",
    units: "Колко?",
    nothing: "Няма достатъчно стоки в склада ти.",
    shift_done: "Вече изкара смяна днес.",
    treasury_empty: "Резервът е празен в момента.",
    action: "Не се получи.",
    network: "Няма връзка с града. Моля, опитай отново.",
  },
};
