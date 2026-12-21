import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} д ${h} ч` : h ? `${h} ч ${m} мин` : `${m} мин`;
};

export const bg: SeasonStrings = {
  n,
  days,
  title: "Сезони",
  short: "Сезонен пропуск",
  seasonName: (k: string) => `Сезон на ${({ tides: "приливите", embers: "жаравата", bloom: "цъфтежа", stars: "звездите", harvest: "жътвата", storms: "бурите", lanterns: "фенерите", frost: "скрежа" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s: number) => `Сезон ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Всеки сезон градът поставя мисии. Обработвайте ферми, ловете риба, разхождайте се по брега, търсете съкровища, пътувайте и строете: брои се всичко, което наистина правите. Печелете XP, изкачете 20 нива и вземете награди. Със Златния пропуск всяко ниво плаща повече, плюс реликви на NICS.",
  signIn: "Влезте, за да играете сезона",
  endsIn: (s: string) => `Свършва след ${s}`,
  level: (l: number, max: number) => `Ниво ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `${n(x)} XP до следващото ниво`,
  maxed: "Достигнато е най-високото ниво",
  checkin: (xp: number) => `Дневно отбелязване · +${xp} XP`,
  checkedIn: "Отбелязахте се днес",
  checkins: (c: number) => `${c} ${c === 1 ? "отбелязване" : "отбелязвания"} този сезон`,
  claimAll: (k: number) => `Вземи ${k} ${k === 1 ? "награда" : "награди"}`,
  nothingToClaim: "Няма чакащи награди",
  gold: "Златен пропуск",
  goldOwned: "Златният пропуск е активен",
  buyGold: (p: number) => `Вземи Златния пропуск · ${n(p)} TIDE`,
  goldNote: "Повече TIDE на всяко ниво и реликви на NICS на нива 10 и 20. Изплаща се, когато стигнете върха.",
  trackFree: "Безплатно",
  trackGold: "Злато",
  rewardFind: { rare: "рядка находка", relic: "реликва на NICS" } as Record<string, string>,
  missionsTitle: "Сезонни мисии",
  missions: {
    harvest: "Приберете реколтата от нивите",
    haul: "Докарайте улов от морето",
    comb: "Разходете се по брега",
    dig: "Копайте в търсенето на съкровища",
    travel: "Пътувайте по света",
    plot: "Купете парцели",
    reserve: "Продайте реколта на Резерва",
    set: "Завършете музейна колекция",
    treasure: "Намерете съкровище на NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Готово",
  go: "Напред",
  leadersTitle: "Лидери на сезона",
  noLeaders: "Отбележете се, за да влезете в класирането на сезона.",
  checkinToast: (xp: number) => `Отбелязахте се: +${xp} XP`,
  passToast: "Златният пропуск е активен. Приятен сезон!",
  claimToast: (k: number, tide: number) => `${k} ${k === 1 ? "награда взета" : "награди взети"}: +${n(tide)} TIDE`,
  findToast: (k: number) => `и ${k} ${k === 1 ? "находка" : "находки"} за музейната ви кутия`,
  errors: {
    session: "Моля, влезте отново.",
    done: "Днес вече се отбелязахте.",
    owned: "Вече имате Златния пропуск този сезон.",
    insufficient: "Няма достатъчно свободни TIDE.",
    nothing: "Още няма чакащи награди.",
    busy: "Момент, опитайте отново.",
    treasury_empty: "Резервът в момента е празен.",
    action: "Нещо се обърка.",
    network: "Няма връзка с града. Моля, опитайте отново.",
  } satisfies Record<SeasonError, string>,
};
