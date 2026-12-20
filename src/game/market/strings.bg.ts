import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const bg: MarketStrings = {
  title: "Градски пазар",
  backToWorld: "Обратно в света",
  intro:
    "Всички стоки на AquaTerra на едно място: реколта, морски дарове, ресурси, строителни материали и изработени стоки. Жителите сами определят цените си; цената на Резерва е долната граница, която градът винаги плаща.",
  stats: (goods, live, traded) => `${n(goods)} стоки · ${n(live)} с открити поръчки · ${n(traded)} единици търгувани за 24 ч`,
  all: "Всички",
  search: "Намери стока",
  nothing: "Няма съвпадения.",
  reserve: "Резерв",
  bid: "Купува по",
  ask: "Продава по",
  last: "Последна",
  noOffers: "Още няма оферти",
  youHave: (u) => `Имаш ${n(u)}`,
  spread: (pct) => `спред ${pct.toFixed(0)}%`,
  pick: "Избери стока, за да видиш книгата с поръчки и да търгуваш.",
  book: "Книга с поръчки",
  emptyBook: (price) => `Още никой не търгува тази стока. Бъди първият: оферта близо до цената на Резерва (${price} TIDE) е честна и за двете страни.`,
  bestAsk: "Купи по най-добрата оферта",
  bestBid: "Продай по най-добрата цена",
  atReserve: "Използвай цената на Резерва",
  receive: (v, tax) => `Получаваш около ${p2(v)} TIDE след ${tax}% данък`,
  signIn: "Влез, за да търгуваш",
  sellAll: (u) => `Всички ${n(u)}`,
  more: "Още пазари",
  tide: "Борса за Tide",
  tideNote: "Купи или продай TIDE",
  realty: "Имоти",
  realtyNote: "Земя и домове",
  caravan: "Звезден керван",
  caravanNote: "Редки стоки",
  farm: "Ферми",
  farmNote: "Отглеждай сам",
  heritage: "Пристанище Наследство",
  heritageNote: "Размени стари NFT",
};
