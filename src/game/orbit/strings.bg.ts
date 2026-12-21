import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const bg: OrbitStrings = {
  tide,
  n,
  title: "Орбита",
  short: "Орбита",
  backToWorld: "Обратно към света",
  intro:
    "Над AquaTerra се върти Слънчевата система. Нейните планети, луни и астероиди съдържат 10 000 минни парцела: Milky Way Marvels. Доведете своя парцел у дома през Пристанището на наследството и добивайте ресурса му всеки ден. Резервът на AquaTerra купува добитото срещу Tide.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} парцела · ${n(owned)} доведени у дома · ${n(miners)} ${miners === 1 ? "миньор" : "миньори"}`,
  notLoaded: "Звездните карти още се чертаят от записите на NFT. Елате след няколко минути.",
  tapHint: "Докоснете планета, за да видите луните и парцелите ѝ.",
  sun: "Слънце",
  belt: "Астероиден пояс",
  outer: "Външна Слънчева система",
  bodies: (k: number) => `${n(k)} ${k === 1 ? "тяло" : "тела"}`,
  claims: (k: number) => `${n(k)} ${k === 1 ? "парцел" : "парцела"}`,
  home: (k: number) => `${n(k)} у дома`,
  rarity: (r: number) => ["", "Обикновен", "Необикновен", "Рядък", "Епичен", "Легендарен", "Митичен"][r] ?? "",
  free: "Още във веригата",
  yours: "Ваш",
  resources: "Ресурси",
  perUnit: (p: number) => `${p} TIDE за единица`,
  bring: "Доведете парцел у дома",
  bringNote: "Имате NFT от Milky Way Marvels? Свържете портфейла си в Пристанището на наследството и го разменете: той става същият парцел тук.",
  mine: "Моите парцели",
  mineAll: "Добий от всички парцели",
  minedToday: "Добито днес",
  perDay: (u: number, res: string) => `${n(u)} ${res} на ден`,
  noClaims: "Още нямате парцели.",
  hold: "Моят трюм",
  holdEmpty: "Трюмът е празен. Добивайте от парцелите си, за да го напълните.",
  sell: "Продай",
  worth: (v: number) => `на стойност ${tide(v)}`,
  mined: (k: number) => `Добито от ${n(k)} ${k === 1 ? "парцел" : "парцела"}. Ресурсите са в трюма ви.`,
  sold: (units: number, res: string, t: number, tax: number) => `Продадени ${n(units)} ${res} за ${tide(t)}. ${tax}% данък върху дохода отиват в Държавната хазна.`,
  resets: (iso: string) => `Следващ добив след ${hoursTo(iso)}`,
  history: "Последни действия",
  logMine: (u: number, res: string) => `Добити ${n(u)} ${res}`,
  logSell: (u: number, res: string, t: number) => `Продадени ${n(u)} ${res} за ${tide(t)}`,
  signIn: "Влезте, за да виждате парцелите си и да добивате.",
  soon: "Скоро: експедиции от Небесното пристанище.",
  close: "Затвори",
  errors: {
    session: "Моля, влезте отново.",
    not_found: "Това тяло не е на картите.",
    mined_today: "Днес вече добихте от всички парцели. Елате утре.",
    no_claims: "Още нямате парцели. Доведете един у дома през Пристанището на наследството.",
    nothing: "В трюма ви няма от този ресурс.",
    units: "Нямате толкова единици.",
    too_little: "Твърде малко за продажба: не прави дори един цял TIDE.",
    action: "Нещо се обърка.",
    network: "Проблем с връзката. Проверете интернета и опитайте отново.",
  } satisfies Record<OrbitError, string>,
}
;
function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} ч ${m} мин` : `${m} мин`;
};
