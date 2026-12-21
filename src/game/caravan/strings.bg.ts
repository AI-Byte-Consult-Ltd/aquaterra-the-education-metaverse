import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} ч ${m} мин` : `${m} мин`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("bg", { hour: "2-digit", minute: "2-digit" });

export const bg: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Звезден керван",
  short: "Керван",
  merchant: "Захир ал-Наджм",
  epithet: "търговец от Кехлибарените звезди",
  intro:
    "От свят отвъд звездите търговецът Захир ал-Наджм превежда кервана си през Звездната порта няколко пъти на ден. Купува реколта, улов от морските ферми, ресурси, материали и стоки от Орбитата и плаща добре за това, от което светът му има нужда. От трюмовете си продава редки партиди, които може да не намерите на Градския пазар. Остава само за кратко.",
  here: (leaves: number) => `Захир е в First Light City · тръгва след ${span(leaves)}`,
  away: (next: number, at: number) => `Керванът е отвъд звездите · следващо пристигане след ${span(next)} (${clock(at)})`,
  banner: (leaves: number) => `Звездният керван е в града · остават ${span(leaves)}`,
  bannerSoon: (next: number) => `Звездният керван пристига след ${span(next)}`,
  visit: "Посети кервана",
  showOnMap: "Покажи на картата",
  schedule: "Пристигания днес, по вашето време",
  stays: (m: number) => `Остава по ${m} минути всеки път.`,
  greeting: [
    "Мир на реколтата ти, приятелю. Камилите ми прекосиха седем небета за стоки като твоите.",
    "А, търговец от Първата светлина! Покажи ми склада си и ще ти покажа цената на звездите.",
    "В моя свят твоята пшеница е злато, а стоманата ти е песен. Ела, да търгуваме.",
  ],
  farewell: "Фенерите ми са прибрани. До следващото завъртане на звездите.",
  buys: "Той купува",
  buysHint: "Стоките, които светът му търси най-много, носят надбавка. Плаща от Резерва на AquaTerra.",
  sells: "Той продава",
  sellsHint: "Редки партиди от трюмовете му. Само до изчерпване.",
  wanted: "Търсено",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% спрямо Резерва` : `${pct}% спрямо Резерва`),
  youHave: (u: number) => `Имате ${n(u)}`,
  wantsLeft: (u: number) => `Взема още ${n(u)}`,
  stockLeft: (u: number) => `${n(u)} в трюмовете му`,
  soldOut: "Изчерпано",
  full: "Има достатъчно",
  sell: "Продай",
  buy: "Купи",
  all: "Всичко",
  purse: (got: number, cap: number) => `Това посещение може да ви плати още ${tide(Math.max(0, cap - got))} (от ${tide(cap)}).`,
  purseCap: (u: number) => `С остатъка от кесията си това посещение взема най-много ${n(u)}.`,
  taxNote: (pct: number) => `${pct}% от всяка продажба на него и ${pct}% вносно мито при всяка покупка отиват в Държавната хазна.`,
  free: (v: number) => `Свободен Tide: ${tide(v)}`,
  signIn: "Влезте, за да търгувате с търговеца.",
  storehouse: "Вашият склад",
  emptyStore: "Складът ви е празен. Първо приберете реколта или пуснете фирма.",
  deals: "Вашите сделки с кервана",
  noDeals: "Още няма сделки.",
  dealSell: (q: number, g: string, net: number) => `Продадени ${n(q)} ${g} · получени ${tide(net)}`,
  dealBuy: (q: number, g: string, cost: number) => `Купени ${n(q)} ${g} · платени ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `Продадени ${n(q)} ${g} за ${tide(net)} (данък ${tide(tax)} за Държавната хазна)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `Купени ${n(q)} ${g} за ${tide(cost)} + ${tide(tax)} вносно мито`,
  traders: (k: number) => `${n(k)} ${k === 1 ? "жител е търгувал" : "жители са търгували"} с него това посещение`,
  farm: "Ферми и пазар",
  errors: {
    session: "Моля, влезте отново.",
    away: "Керванът си тръгна. Елате при следващото пристигане.",
    good: "Той не търгува с това.",
    units: "Проверете броя единици.",
    nothing: "Няма достатъчно в склада ви.",
    demand: "Това посещение вече купи всичко, което иска от тази стока.",
    purse: "Това посещение ви плати всичко, което може.",
    too_little: "Твърде малко, за да струва цял TIDE.",
    not_sold: "Това посещение не продава тази стока.",
    stock: "Изчерпано.",
    insufficient: "Няма достатъчно свободен Tide (приветственият Tide е само за земя).",
    action: "Нещо се обърка.",
    network: "Няма връзка с кервана. Опитайте отново.",
  } satisfies Record<CaravanError, string>,
};
