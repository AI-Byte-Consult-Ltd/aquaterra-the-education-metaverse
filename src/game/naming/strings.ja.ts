import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}時間${m}分` : m ? `${m}分${x}秒` : `${x}秒`;
};

export const ja: NamingStrings = {
  n,
  span,
  title: "命名権オークション",
  short: "命名権オークション",
  intro:
    "AquaTerra Worldの地図にあなたの名を刻みましょう。毎日いくつかの通り、島、港が24時間のオークションに出品されます。最高額の入札者は、その場所に名誉名を付ける権利を得て、名前はすべての住民にずっと表示されます。住所は変わらず、その横に名前が並びます。",
  raised: (v) => `国庫に集まった額: ${n(v)} TIDE`,
  rules: (hours, step, snipe, lead) => `各出品は${hours}時間。新しい入札は最高額を${step}%上回る必要があります。終了前${snipe}分以内の入札で${snipe}分延長されます。ほかの人に上回られると、TIDEはすぐに戻ります。同時に最高入札者になれるのは${lead}件まで。落札額は国庫に入ります。`,
  kinds: { street: "通り", island: "島", port: "港" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "出品中",
  endsIn: (s) => `終了まで${s}`,
  ending: "終了処理中…",
  reserve: (v) => `開始価格 ${n(v)} TIDE`,
  top: (v, who) => `${n(v)} TIDE · ${who}`,
  noBids: "まだ入札はありません",
  bids: (k) => `入札${k}件`,
  youLead: "あなたが最高額",
  bid: "入札する",
  minBid: (v) => `最低 ${n(v)}`,
  showMap: "地図で見る",
  free: (v, held) => `使える額: ${n(v)} TIDE${held ? ` · 入札中: ${n(held)}` : ""}`,
  buyTide: "TIDEを購入",
  toName: "落札しました！名前を付けましょう",
  namePh: "名誉名(3~28文字)",
  save: "命名する",
  hall: "名前の殿堂",
  hallEmpty: "まだ名前はありません。最初の名前が今まさに競られています。",
  namedBy: (who) => `命名者: ${who}`,
  waiting: (who) => `落札者: ${who}(命名待ち)`,
  clear: "消去",
  signIn: "入札するにはサインインしてください",
  honor: (name, who) => `「${name}」 · ${who}さんによる名誉名`,
  toast: {
    bid: (v) => `${n(v)} TIDEで入札しました。幸運を！`,
    named: (s) => `「${s}」が地図に載りました。`,
    cleared: "名前を消去しました。",
  },
  errors: {
    session: "もう一度サインインしてください。",
    not_found: "見つかりません。",
    closed: "この出品は終了しました。",
    low: "入札額が最低額を下回っています。",
    limit: "最高入札者になれる件数の上限に達しています。",
    insufficient: "自由に使えるTIDEが足りません。",
    name: "文字、数字、スペース、- と ' を使って3~28文字にしてください(リンクやブランド名は不可)。",
    named: "すでに名前があります。",
    taken: "その名前はすでに地図にあります。",
    forbidden: "創設者だけができます。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<NamingError, string>,
};
