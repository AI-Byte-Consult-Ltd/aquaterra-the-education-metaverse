import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}時間${m}分` : `${m}分`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("ja", { hour: "2-digit", minute: "2-digit" });

export const ja: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "星のキャラバン",
  short: "キャラバン",
  merchant: "ザヒール・アル=ナジュム",
  epithet: "琥珀の星々の商人",
  intro:
    "星々のかなたの世界から、商人ザヒール・アル=ナジュムが1日に数回、スターゲートを通ってキャラバンを率いて来ます。収穫物、海の養殖場の水産物、資源、素材、Orbitの品を買い取り、故郷で必要なものには高値を払います。積荷からは、シティマーケットでは見つからない珍しい品も売ります。滞在はわずかな時間です。",
  here: (leaves) => `ザヒールはFirst Light Cityに滞在中 · 出発まで${span(leaves)}`,
  away: (next, at) => `キャラバンは星のかなたです · 次の到着まで${span(next)}(${clock(at)})`,
  banner: (leaves) => `星のキャラバンが滞在中 · 残り${span(leaves)}`,
  bannerSoon: (next) => `星のキャラバン到着まで${span(next)}`,
  visit: "キャラバンを訪ねる",
  showOnMap: "地図に表示",
  schedule: "本日の到着時刻(あなたの現地時間)",
  stays: (m) => `毎回${m}分間滞在します。`,
  greeting: ["あなたの実りに平安あれ、友よ。このような品のために、わがラクダは七つの空を越えてきました。", "おお、First Lightの商人よ！倉庫を見せてくだされば、星々の値をお見せしましょう。", "私の世界では、あなたの小麦は黄金、鋼は歌。さあ、取引しましょう。"],
  farewell: "ランタンは片付けました。星々がまた巡る日まで。",
  buys: "買い取り",
  buysHint: "彼の世界で最も求められる品には上乗せがあります。支払いはAquaTerraリザーブから行われます。",
  sells: "販売",
  sellsHint: "積荷の珍しい品。在庫がなくなり次第終了です。",
  wanted: "求む",
  vsReserve: (pct) => (pct >= 0 ? `リザーブ比 +${pct}%` : `リザーブ比 ${pct}%`),
  youHave: (u) => `所持 ${n(u)}`,
  wantsLeft: (u) => `あと${n(u)}買い取り可`,
  stockLeft: (u) => `在庫 ${n(u)}`,
  soldOut: "売り切れ",
  full: "買い取り終了",
  sell: "売る",
  buy: "買う",
  all: "すべて",
  purse: (got, cap) => `今回の滞在中、あと${tide(Math.max(0, cap - got))}まで支払えます(上限${tide(cap)})。`,
  purseCap: (u) => `今回の残り資金で買い取れるのは最大${n(u)}です。`,
  taxNote: (pct) => `彼への売却額の${pct}%と、購入時の輸入税${pct}%が国庫に入ります。`,
  free: (v) => `自由に使えるTide: ${tide(v)}`,
  signIn: "商人と取引するにはサインインしてください。",
  storehouse: "あなたの倉庫",
  emptyStore: "倉庫は空です。まず畑を収穫するか、会社を運営しましょう。",
  deals: "キャラバンとの取引",
  noDeals: "まだ取引はありません。",
  dealSell: (q, g, net) => `売却: ${g} ${n(q)} · 受取${tide(net)}`,
  dealBuy: (q, g, cost) => `購入: ${g} ${n(q)} · 支払${tide(cost)}`,
  soldToast: (q, g, net, tax) => `${g} ${n(q)}を${tide(net)}で売りました(税${tide(tax)}は国庫へ)`,
  boughtToast: (q, g, cost, tax) => `${g} ${n(q)}を${tide(cost)}+輸入税${tide(tax)}で購入しました`,
  traders: (k) => `今回の滞在で取引した住民: ${n(k)}人`,
  farm: "農場とマーケット",
  errors: {
    session: "もう一度サインインしてください。",
    away: "キャラバンは出発しました。次の到着時にまたどうぞ。",
    good: "この品は取り扱っていません。",
    units: "数量をご確認ください。",
    nothing: "倉庫の在庫が足りません。",
    demand: "今回の滞在では、この品はもう必要な分を買い取りました。",
    purse: "今回の滞在で支払える分はすべて支払い済みです。",
    too_little: "少なすぎて1 TIDEに届きません。",
    not_sold: "今回の滞在ではこの品を売っていません。",
    stock: "売り切れです。",
    insufficient: "自由に使えるTideが足りません(ウェルカムTideは土地専用です)。",
    action: "問題が発生しました。",
    network: "キャラバンに接続できません。もう一度お試しください。",
  } satisfies Record<CaravanError, string>,
};
