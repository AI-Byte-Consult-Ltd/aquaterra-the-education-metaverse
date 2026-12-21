import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} д ${h} ч` : h ? `${h} ч ${m} мин` : `${m} мин`;
};

export const bg: BondStrings = {
  n,
  span,
  title: "Офиси и облигации",
  short: "Офиси и облигации",
  intro:
    "Подкрепете кварталите, в които вярвате. Дайте TIDE назаем на квартал чрез облигация и си ги върнете с купон или отворете офис там и печелете всеки ден от живота на квартала. Колкото повече квартали покриват офисите ви, толкова по-силна е мрежата ви.",
  tabs: { bonds: "Облигации на квартали", offices: "Офиси" } as Record<string, string>,
  total: (v: number) => `${n(v)} TIDE подкрепят кварталите`,
  bondsIntro: (unit: number, max: number) =>
    `Облигациите са кратни на ${n(unit)} TIDE, до ${n(max)} TIDE наведнъж. Парите отиват в Резерва и строят квартала; на падежа ги получавате обратно с купона. Без предсрочно изплащане.`,
  district: "Квартал",
  amount: "Сума, TIDE",
  term: "Срок",
  termOpt: (d: number, r: number) => `${d} дни · ${r}%`,
  coupon: (v: number) => `купон ${n(v)} TIDE`,
  buy: "Купи облигация",
  mine: "Вашите облигации",
  outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE в облигации`,
  matures: (s: string) => `падеж след ${s}`,
  matured: "на падеж",
  repaid: "изплатена",
  redeem: "Изплати падежиралите",
  coupons: (v: number) => `Спечелени купони: ${n(v)} TIDE`,
  backed: "Най-подкрепяни квартали",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `Офисът струва ${n(price)} TIDE, по един на квартал, ${seats} места на квартал. Носи ${n(base)} TIDE на ден плюс дял от ${pct}% на ден от облигациите в този квартал (до ${n(max)} на ден). Всеки допълнителен квартал в мрежата ви добавя +${net}% към всички ваши офиси (до +${netMax}%). Доходът ви чака до ${cap} дни.`,
  myOffices: "Вашите офиси",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/ден`,
  pending: (v: number) => `${n(v)} готови`,
  earned: (v: number) => `Офисите спечелиха: ${n(v)} TIDE`,
  collect: "Събери",
  seats: (k: number, max: number) => `${k}/${max} места`,
  open: (p: number) => `Отвори офис · ${n(p)}`,
  yours: "Вашият офис",
  full: "Пълно",
  signIn: "Влезте, за да инвестирате",
  toast: {
    bought: "Облигацията е купена. Кварталът ви благодари.",
    redeemed: (k: number, v: number) => `${k} ${k === 1 ? "облигация изплатена" : "облигации изплатени"}: ${n(v)} TIDE`,
    opened: "Офисът е отворен. Добре дошли в квартала!",
    collected: (v: number) => `Събрани ${n(v)} TIDE`,
  },
  errors: {
    session: "Моля, влезте отново.",
    not_found: "Не е намерено.",
    term: "Изберете 7, 14 или 28 дни.",
    units: "Използвайте сума, кратна на 100 TIDE.",
    limit: "Това е повече, отколкото може да държите в облигации.",
    insufficient: "Няма достатъчно свободни TIDE.",
    not_ready: "Още нищо не е готово.",
    owned: "Вече имате офис там.",
    full: "Всички места в този квартал са заети.",
    treasury_empty: "Резервът в момента е празен.",
    action: "Не се получи.",
    network: "Няма връзка с града. Моля, опитайте отново.",
  } as Record<BondError, string>,
};
