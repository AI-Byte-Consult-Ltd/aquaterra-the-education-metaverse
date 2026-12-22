import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} д ${h} ч` : h ? `${h} ч ${m} мин` : `${m} мин`;
};

export const bg: GarageStrings = {
  n,
  span,
  title: "Гараж и маршрути",
  short: "Гараж и маршрути",
  intro:
    "Ваши колела, платна и крила. Карайте стоки от склада си до други квартали и ги продавайте там с надбавка за разстояние или се запишете за днешното състезание и вземете наградния фонд.",
  tabs: { garage: "Гараж", routes: "Търговски маршрути", race: "Състезание" } as Record<string, string>,
  vehicle: { scooter: "Скутер", car: "Спортна кола", truck: "Камион", yacht: "Яхта", jet: "Частен самолет", sleigh: "Шейна" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v: number) => `${n(v)} полета/ч`,
  hold: (v: number) => `товар ${n(v)} единици`,
  noRace: "без състезания",
  buy: (p: number) => `Купи · ${n(p)} TIDE`,
  owned: "Във вашия гараж",
  routesIntro: (base: number, per: number, max: number, wanted: number) =>
    `Натоварете стоки от склада си и ги закарайте от мястото, където сте, до друг квартал. Там се продават на цената на Резерва +${base}%, плюс 1% на всеки ${per} полета (до +${max}%), и още +${wanted}% за стоките, които кварталът търси днес.`,
  from: (d: string) => `От ${d}`,
  needVehicle: "Първо купете превозно средство в гаража.",
  emptyStore: "Складът ви е празен. Приберете реколта от ферма или донесете улов от морето.",
  pickVehicle: "Превозно средство",
  pickGood: "Стоки",
  pickUnits: "Единици",
  pickTo: "Дестинация",
  wanted: "търсено днес",
  premium: (p: number) => `+${p}%`,
  estimate: (v: number, h: number) => `≈ ${v.toFixed(2)} TIDE при пристигане · ${h.toFixed(1)} ч`,
  go: "Изпрати",
  runs: "На път",
  arrives: (s: string) => `пристига след ${s}`,
  arrived: "пристигна",
  sold: (v: number) => `продадено за ${n(v)} TIDE`,
  unload: "Разтовари и продай",
  today: (k: number, max: number) => `${k}/${max} курса днес`,
  earned: (v: number) => `Спечелено по маршрути: ${n(v)} TIDE`,
  raceIntro: (fee: number, bonus: number) =>
    `Едно състезание на ден. Запишете едно от превозните си средства за ${n(fee)} TIDE; състезанието се провежда в края на деня (UTC). Броят се скоростта и късметът. Награди: 60% / 25% / 15% от фонда, а Резервът добавя ${n(bonus)} TIDE за победителя.`,
  pool: (v: number) => `Награден фонд: ${n(v)} TIDE`,
  startsIn: (s: string) => `Състезание след ${s}`,
  enter: (k: string) => `Запиши се с ${k}`,
  entered: (k: string) => `Състезавате се с ${k}`,
  runners: "На старта",
  noRunners: "Още никой не се е записал. Бъдете първи.",
  last: (d: string) => `Последно състезание · ${d}`,
  won: (v: number) => `Спечелено в състезания: ${n(v)} TIDE`,
  signIn: "Влезте, за да карате",
  toast: {
    bought: "Превозното средство е в гаража ви.",
    started: (h: number) => `На път · ${h.toFixed(1)} ч`,
    delivered: (k: number, v: number) => `${k} ${k === 1 ? "доставка продадена" : "доставки продадени"} за ${n(v)} TIDE`,
    entered: "На старта сте. Успех!",
  },
  errors: {
    session: "Моля, влезте отново.",
    not_found: "Не е намерено.",
    owned: "Вече го имате.",
    insufficient: "Няма достатъчно свободни TIDE.",
    no_vehicle: "Първо ви трябва това превозно средство.",
    busy: "Това превозно средство е на път.",
    limit: "Днес повече курсове не може.",
    units: "Колко единици?",
    hold: "Това не се побира в товарното пространство.",
    nothing: "Няма достатъчно стоки в склада ви.",
    not_ready: "Още нищо не е пристигнало.",
    no_race: "Самолетите не се състезават.",
    entered: "Вече участвате в днешното състезание.",
    treasury_empty: "Резервът в момента е празен.",
    action: "Не се получи.",
    network: "Няма връзка с града. Моля, опитайте отново.",
  } as Record<GarageError, string>,
};
