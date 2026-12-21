import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} д ${h} ч` : h ? `${h} ч ${m} мин` : `${m} мин`;
};

export const bg: FreightStrings = {
  n,
  span,
  title: "Градски товари",
  short: "Товари",
  intro:
    "Насипни товари из целия свят. Всеки ден кварталите публикуват договори за превоз: трябва им товар от една стока и плащат над цената на Резерва. Изпращайте от квартал, където имате фирма или ферма. Влаковете и фериботите са евтини, но искат гара или пристанище в двата края, затова печелят предприятията до релсите и доковете.",
  tabs: { contracts: "Договори", shipments: "Пратки" } as Record<string, string>,
  mode: { truck: "Камион", train: "Товарен влак", ferry: "Товарен ферибот" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} полета/ч · ${rate}% от стойността на 100 полета · до ${n(max)} единици`,
  needs: { truck: "пътища, същата земя", train: "гара в двата края", ferry: "пристанище в двата края" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `Нови договори след ${s}`,
  moved: (u: number) => `${n(u)} единици превозени тази седмица`,
  ship: "Изпрати",
  from: "От",
  by: "С",
  units: "Единици",
  noOrigin: "Изпращате от квартали, където имате фирма или ферма. Първо създайте такава в Индустрия или Ферми.",
  noRoute: "Няма линия оттук: няма обща земя, гара или пристанище.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE при доставка · такса ${n(fee)} TIDE · ${h.toFixed(1)} ч`,
  have: (u: number) => `имате ${n(u)}`,
  full: "Пълно",
  today: (k: number, max: number) => `${k}/${max} пратки днес`,
  hubShare: (p: number) => `${p}% от таксата за влак или ферибот отиват при собственика на гарата или пристанището, откъдето изпращате.`,
  shipments: "Вашите пратки",
  none: "Още няма пратки.",
  arrives: (s: string) => `пристига след ${s}`,
  arrived: "пристигна",
  paid: (v: number) => `платени ${n(v)} TIDE`,
  unload: "Разтовари и вземи парите",
  earned: (v: number) => `Печалба от товари: ${n(v)} TIDE`,
  signIn: "Влезте, за да изпращате",
  toast: {
    sent: (h: number, fee: number) => `На път · ${h.toFixed(1)} ч · такса ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `${k} ${k === 1 ? "пратка доставена" : "пратки доставени"} · ${n(v)} TIDE`,
  },
  errors: {
    session: "Моля, влезте отново.",
    not_found: "Този договор вече го няма.",
    mode: "Тази линия не минава между тези квартали.",
    origin: "Изберете квартал, където имате фирма или ферма.",
    limit: "Днес повече пратки не може.",
    units: "Колко единици?",
    too_big: "Твърде голямо за един товар от този вид.",
    full: "Договорът не изисква толкова.",
    insufficient: "Няма достатъчно свободни TIDE за таксата.",
    nothing: "Няма достатъчно стоки в склада ви.",
    not_ready: "Още нищо не е пристигнало.",
    treasury_empty: "Резервът в момента е празен.",
    action: "Не се получи.",
    network: "Няма връзка с града. Моля, опитайте отново.",
  } as Record<FreightError, string>,
};
