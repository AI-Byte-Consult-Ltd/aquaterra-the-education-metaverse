import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const ja: MarketStrings = {
  title: "シティマーケット",
  backToWorld: "世界に戻る",
  intro:
    "AquaTerraのすべての品が一か所に。収穫物、海産物、資源、建材、工芸品。価格は住民が決め、リザーブ価格は都市がいつでも支払う最低価格です。",
  stats: (goods, live, traded) => `${n(goods)}品目 · 注文中${n(live)}品目 · 24時間の取引${n(traded)}個`,
  all: "すべて",
  search: "品物を探す",
  nothing: "該当するものがありません。",
  reserve: "リザーブ",
  bid: "買値",
  ask: "売値",
  last: "直近",
  noOffers: "まだ注文がありません",
  youHave: (u) => `所持 ${n(u)}`,
  spread: (pct) => `価格差 ${pct.toFixed(0)}%`,
  pick: "品物を選ぶと注文一覧が表示され、取引できます。",
  book: "注文一覧",
  emptyBook: (price) => `この品はまだ誰も取引していません。最初の一人になりましょう。リザーブ価格(${price} TIDE)に近い注文なら双方に公平です。`,
  bestAsk: "最安値で買う",
  bestBid: "最高値で売る",
  atReserve: "リザーブ価格を使う",
  receive: (v, tax) => `税${tax}%を引いて約${p2(v)} TIDEを受け取ります`,
  signIn: "取引するにはサインインしてください",
  sellAll: (u) => `すべて ${n(u)}`,
  more: "ほかのマーケット",
  tide: "Tide取引所",
  tideNote: "TIDEを売買",
  realty: "不動産",
  realtyNote: "土地と家",
  caravan: "星のキャラバン",
  caravanNote: "珍しい品",
  farm: "農場",
  farmNote: "自分で育てる",
  heritage: "ヘリテージ港",
  heritageNote: "以前のNFTを交換",
};
