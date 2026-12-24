import type { CropGroup, FarmError } from "./api";
import type { FarmStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const cents = (v: number) => (Math.floor(v * 100 + 1e-6) / 100).toFixed(2);
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 })} TIDE`;

function left(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const mins = Math.ceil(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} ч ${m} мин` : `${m} мин`;
}

/** Name with icon of any good in the storehouse: crops, materials and Orbit goods (sky + resource). */
export function goodName(t: { crops: Record<string, string>; icons: Record<string, string> }, k: string) {
  if (!t.crops[k] && k.startsWith("sky")) return `🛰️ ${k.slice(3, 4).toUpperCase()}${k.slice(4)} (Orbit)`;
  return `${t.icons[k] ?? ""} ${t.crops[k] ?? k}`;
}

export const bg: FarmStrings = {
  n,
  tide,
  price,
  title: "Ферми",
  short: "Ферми",
  backToWorld: "Обратно към света",
  intro:
    "Превърнете земята си в нива, а водния си парцел в морска ферма за миди, скариди и риба. Културата покрива целия парцел: купете семената, изчакайте да порасне, приберете реколтата в хамбара. Продайте реколтата на други жители на Градския пазар или на Резерва на AquaTerra по базовата му цена.",
  stats: (fields: number, farmers: number) => `${n(fields)} ${fields === 1 ? "нива расте" : "ниви растат"} · ${n(farmers)} ${farmers === 1 ? "фермер" : "фермери"}`,
  signIn: "Влезте, за да обработвате земята си.",
  crops: {
    rose: "Рози", tulip: "Лалета", sunflower: "Слънчогледи", lavender: "Лавандула",
    strawberry: "Ягоди", grape: "Грозде", apple: "Ябълки", orange: "Портокали",
    carrot: "Моркови", potato: "Картофи", tomato: "Домати", pumpkin: "Тикви",
    pine: "Елха", wheat: "Пшеница", rice: "Ориз", tea: "Чай", coffee: "Кафе", mussel: "Миди", shrimp: "Скариди", fish: "Риба",
    saffron: "Шафран", truffle: "Трюфели", vanilla: "Ванилия", pearl: "Перли", kelp: "Водорасли", sushi: "Суши", soap: "Морски сапун",
    wood: "Дървесина", clay: "Глина", stone: "Камък", sand: "Пясък", iron: "Желязна руда", copper: "Медна руда", gold: "Злато", oil: "Суров нефт",
    bricks: "Тухли", steel: "Стомана", glass: "Стъкло", concrete: "Бетон", materials: "Строителни материали",
    furniture: "Мебели", tools: "Инструменти", engine: "Двигател", appliances: "Уреди", car: "Кола", boat: "Лодка",
    seapod: "Комплект морска капсула", satellite: "Сателит", nicscore: "Чип NICS Core",
  } as Record<string, string>,
  icons: {
    rose: "🌹", tulip: "🌷", sunflower: "🌻", lavender: "💜", strawberry: "🍓", grape: "🍇", apple: "🍎", orange: "🍊",
    carrot: "🥕", potato: "🥔", tomato: "🍅", pumpkin: "🎃", wheat: "🌾", pine: "🎄", rice: "🍚", tea: "🍵", coffee: "☕️", mussel: "🦪", shrimp: "🦐", fish: "🐟",
    saffron: "🌸", truffle: "🍄", vanilla: "🌼", pearl: "⚪", kelp: "🌿", sushi: "🍣", soap: "🧼",
    wood: "🪵", clay: "🟫", stone: "🪨", sand: "⏳", iron: "⛏️", copper: "🟠", gold: "🥇", oil: "🛢️",
    bricks: "🧱", steel: "🔩", glass: "🪟", concrete: "🏗️", materials: "📦",
    furniture: "🪑", tools: "🛠️", engine: "⚙️", appliances: "📺", car: "🚗", boat: "🚤", seapod: "🫧", satellite: "🛰️", nicscore: "💠",
  } as Record<string, string>,
  groups: { flowers: "Цветя", fruit: "Плодове", vegetables: "Зеленчуци", grain: "Зърно", plantation: "Плантации", sea: "Морска ферма",
    raw: "Суровини", material: "Строителни материали", orbit: "От Орбитата", crafted: "Изработени стоки" } satisfies Record<CropGroup, string>,
  hours: (h: number) => (h >= 24 && h % 24 === 0 ? `${h / 24} ${h === 24 ? "ден" : "дни"}` : `${h} ч`),
  myFields: "Моите ниви",
  noPlots: "Още нямате земя. Първо купете парцел в света.",
  blockLand: "Тук стоят съоръжения: нищо не расте.",
  blockWorks: "Тук работи фирма. Разглобете я в Индустрия, за да обработвате тази земя.",
  sections: { farm: "Реколта", industry: "Ресурси и материали", craft: "Изработени", orbit: "Орбита" } as Record<string, string>,
  blockBuilding: "Тук сте построили къща. Съборете я в прозореца на парцела, за да обработвате тази земя.",
  empty: "Готово за засаждане",
  choose: "Изберете култура",
  growing: (crop: string, units: number, iso: string) => `${crop}: ${n(units)} узряват след ${left(iso)}`,
  ripe: (crop: string, units: number, wilts: string) => `${crop}: ${n(units)} узряха! Приберете до ${left(wilts)}, иначе половината ще повехне.`,
  wilted: (crop: string) => `${crop}: повехна, остана половината`,
  harvest: "Прибери",
  harvestAll: "Прибери всичко узряло",
  dig: "Изкопай",
  digConfirm: "Семената ще се загубят. Докоснете пак",
  planted: (seed: number) => `Засадено. Семената струваха ${tide(seed)}.`,
  harvested: (fields: number, units: number) => `Прибрани ${n(fields)} ${fields === 1 ? "нива" : "ниви"}: ${n(units)} единици в хамбара.`,
  share: "Сподели",
  shareText: "Виж фермата ми в AquaTerra World: току-що прибрах реколтата. Ела да отглеждаме един до друг!",
  destroyed: (k: number) => `${n(k)} ${k === 1 ? "нива беше застроена и загубена" : "ниви бяха застроени и загубени"}.`,
  barn: "Хамбар",
  barnEmpty: "Хамбарът е празен. Приберете реколта или купете на пазара.",
  reserve: "Продай на Резерва",
  reserveNote: (cap: number, today: number, tax: number) =>
    `Резервът купува на базовата си цена, до ${tide(cap)} на ден (днес ${tide(today)}). ${tax}% данък върху дохода отиват в Държавната хазна.`,
  sold: (units: number, crop: string, t: number, carry: number) =>
    `Продадени ${n(units)} ${crop} на Резерва за ${tide(t)}.` + (carry > 0 ? ` ${cents(carry)} TIDE остават в кредита ви при Резерва.` : ""),
  worth: (v: number) => `Резервът плаща ${cents(v)} TIDE`,
  credit: (c: number) => `Кредит при Резерва: ${cents(c)} TIDE. Малките продажби се натрупват тук и се изплащат, щом съберат цял TIDE.`,
  market: "Продай на пазара",
  marketMoved: "Градски пазар",
  marketMovedNote: "Реколта, ресурси и изработени стоки: всяка книга с поръчки вече е на отделна страница.",
  marketNote: (tax: number) => `Жителите търгуват помежду си на свои цени. Поръчките се срещат на цената на поръчката, която е била там първа. Продавачът плаща ${tax}% данък на Държавната хазна.`,
  crop: "Култура",
  reservePrice: "Резерв",
  bid: "Най-добра купува",
  ask: "Най-добра продава",
  last: "Последна",
  volume: "24 ч",
  asks: "Продават",
  bids: "Купуват",
  trades: "Последни сделки",
  noOrders: "Още няма поръчки.",
  buy: "Купи",
  sell: "Продай",
  qty: "Единици",
  priceEach: "Цена за единица",
  total: (v: number) => `Общо ${tide(v)}`,
  place: (side: "buy" | "sell"): string => (side === "buy" ? "Пусни поръчка за купуване" : "Пусни поръчка за продажба"),
  filled: (fills: number) => (fills > 0 ? `Поръчката е пусната: ${n(fills)} ${fills === 1 ? "сделка извършена" : "сделки извършени"}.` : "Поръчката е в книгата."),
  myOrders: "Моите отворени поръчки",
  orderLine: (side: "buy" | "sell", left: number, qty: number, crop: string, p: number) =>
    `${side === "buy" ? "Купува" : "Продава"} ${n(left)}/${n(qty)} ${crop} по ${price(p)}`,
  cancel: "Откажи",
  cancelled: "Поръчката е отказана, задържаните стоки са върнати.",
  free: (v: number) => `Свободни за харчене: ${tide(v)}`,
  history: "История",
  log: {
    plant: (c: string, u: number, t: number) => `Засадени ${c} (семена за ${tide(t)})`,
    harvest: (c: string, u: number) => `Прибрани ${n(u)} ${c}`,
    clear: (c: string) => `Изкопани ${c}`,
    reserve: (c: string, u: number, t: number) => `Продадени ${n(u)} ${c} на Резерва за ${tide(t)}`,
    buy: (c: string, u: number, t: number) => `Купени ${n(u)} ${c} за ${tide(t)}`,
    sell: (c: string, u: number, t: number) => `Продадени ${n(u)} ${c} на пазара, получени ${tide(t)}`,
    barter: (c: string, u: number) => `Получени ${n(u)} ${c} чрез бартер`,
    produce: (c: string, u: number) => `Събрани ${n(u)} ${c} от фирма`,
    setup: (c: string, u: number, t: number) => `Създадена фирма за ${c} (${tide(t)})`,
    dismantle: (c: string) => `Разглобена фирма за ${c}`,
    feed: (c: string, u: number) => `Нивите са подхранени с ${n(u)} ${c}`,
    ship: (c: string, u: number) => `Свалени ${n(u)} ${c} от Орбитата`,
    build: (c: string, u: number, t: number) => `Построено със собствени материали, спестени ${tide(t)}`,
    salvage: (c: string, u: number) => `Върнати ${n(u)} единици материали от съборена сграда`,
    city: (c: string, u: number, t: number) => `Доставени ${n(u)} ${c} по поръчка на града, получени ${tide(t)}`,
    project: (c: string, u: number) => `Дадени ${n(u)} ${c} за градски проект`,
    farmorder: (c: string, u: number, t: number) => `Доставени ${n(u)} ${c} по поръчка, получени ${tide(t)}`,
  } as Record<string, (c: string, u: number, t: number) => string>,
  logOther: (c: string, u: number) => `${c} ${n(u)}`.trim(),
  close: "Затвори",
  errors: {
    session: "Моля, влезте отново.",
    not_found: "Не е намерено.",
    not_owner: "Само собственикът може да обработва този парцел.",
    crop: "Непозната култура.",
    land: "Тук нищо не расте.",
    building: "Тук има сграда.",
    planted: "Тук вече расте нещо.",
    not_ripe: "Още нищо не е узряло.",
    insufficient: "Няма достатъчно свободен Tide (приветственият Tide е само за земя).",
    nothing: "Няма достатъчно в хамбара.",
    units: "Проверете броя единици.",
    too_little: "Твърде малко, за да струва цял TIDE.",
    cap: "Резервът е изкупил дневния си лимит от вас. Опитайте Градския пазар или елате утре.",
    side: "Изберете купуване или продажба.",
    price: "Проверете цената (поне 0,01 TIDE).",
    too_many: "Твърде много отворени поръчки. Първо откажете една.",
    place: "Това не расте тук: морските ферми са за водни парцели, културите за земя.",
    works: "На този парцел работи фирма.",
    action: "Нещо се обърка.",
    no_free: "Всички подходящи полета вече са засети.",
    expired: "Тази поръчка е приключила.",
    rare_limit: "Вече отглеждате най-много редки култури наведнъж.",
    network: "Няма връзка с фермерската служба. Опитайте отново.",
  } satisfies Record<FarmError, string>,
};
