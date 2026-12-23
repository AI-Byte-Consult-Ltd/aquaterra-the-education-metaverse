import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ja: EstateStrings = {
  n,
  title: "不動産とレベル",
  short: "不動産",
  intro: (pct, max) => `建物を1レベルずつ改良しましょう。コテージや超高層ビルの毎日の収入が1レベルごとに+${pct}%、最大レベル${max}まで上がります。地区の成長も収入になります。町、都市、大都市にある建物はより多く稼ぎます。家と会社で地区を満たせば、そこのみんなが得をします。`,
  levelName: ["スタンダード", "リノベーション", "コンフォート", "プレミアム", "ラグジュアリー", "アイコニック"],
  districtName: ["開拓地", "集落", "町", "都市", "大都市"],
  kind: { cottage: "コテージ", tower: "超高層ビル" } as Record<string, string>,
  floors: (f) => `${f}階建て`,
  perDay: (v) => `1日${v.toFixed(1)} TIDE`,
  base: (v) => `基本 ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v) => `受け取り待ち ${n(v)} TIDE`,
  up: (p) => `レベルアップ · ${n(p)} TIDE`,
  mats: (need, have, depot) => `+ 建材${n(need)}個${have > 0 ? `(所持 ${n(have)})` : ""}${depot && need > have ? `、不足分はデポから1個${depot.toFixed(2)}` : ""}`,
  max: "最高レベル",
  notReady: "まだ建設中です",
  none: "完成した建物はまだありません。まず区画にコテージか超高層ビルを建てましょう。",
  districts: "ボーナスのある地区",
  noDistricts: "まだ「町」になった地区はありません。家と会社が地区を成長させます。",
  bonusTable: (t, c, m) => `町 +${t}% · 都市 +${c}% · 大都市 +${m}%`,
  score: (s) => `スコア ${n(s)}`,
  signIn: "不動産を見るにはサインインしてください",
  toast: { up: (l) => `${l}になりました！` },
  errors: {
    session: "もう一度サインインしてください。",
    not_owner: "あなたの区画ではありません。",
    no_building: "そこに建物はありません。",
    building: "完成するまでお待ちください。",
    max_level: "すでに最高レベルです。",
    insufficient: "自由に使えるTIDEが足りません。",
    treasury_empty: "現在リザーブは空です。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<EstateError, string>,
};
