import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
};

export const ja: FreightStrings = {
  n,
  span,
  title: "都市貨物",
  short: "貨物",
  intro:
    "世界を行き交う大口貨物です。毎日、各地区が貨物契約を出します。必要な品をまとめて届けると、リザーブ価格より高く支払われます。会社か農場のある地区から出荷できます。列車とフェリーは安い代わりに両端に駅や港が必要なので、線路や埠頭のそばの工場が有利です。",
  tabs: { contracts: "契約", shipments: "輸送" } as Record<string, string>,
  mode: { truck: "トラック", train: "貨物列車", ferry: "貨物フェリー" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed, rate, max) => `時速${n(speed)}マス · 100マスごとに価格の${rate}% · 最大${n(max)}個`,
  needs: { truck: "道路、同じ陸地", train: "両端に駅が必要", ferry: "両端に港が必要" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s) => `新しい契約まで${s}`,
  moved: (u) => `今週の輸送量 ${n(u)}個`,
  ship: "出荷",
  from: "送信元",
  by: "輸送手段",
  units: "数量",
  noOrigin: "出荷できるのは会社か農場のある地区からです。まず工業か農場で始めましょう。",
  noRoute: "ここからの路線はありません。地続きでなく、駅も港もありません。",
  estimate: (pay, fee, h) => `納品時 約${pay.toFixed(1)} TIDE · 運賃${n(fee)} TIDE · ${h.toFixed(1)}時間`,
  have: (u) => `所持 ${n(u)}`,
  full: "満員",
  today: (k, max) => `今日の出荷 ${k}/${max}`,
  hubShare: (p) => `列車とフェリーの運賃の${p}%は、出発する駅や港の所有者に入ります。`,
  shipments: "あなたの輸送",
  none: "まだ輸送はありません。",
  arrives: (s) => `到着まで${s}`,
  arrived: "到着",
  paid: (v) => `受取 ${n(v)} TIDE`,
  unload: "荷降ろしして受け取る",
  earned: (v) => `貨物の利益: ${n(v)} TIDE`,
  signIn: "出荷するにはサインインしてください",
  toast: {
    sent: (h, fee) => `輸送中 · ${h.toFixed(1)}時間 · 運賃${n(fee)} TIDE`,
    delivered: (k, v) => `${k}件を納品しました · ${n(v)} TIDE`,
  },
  errors: {
    session: "もう一度サインインしてください。",
    not_found: "その契約はもうありません。",
    mode: "この2つの地区を結ぶ路線はありません。",
    origin: "会社か農場のある地区を選んでください。",
    limit: "今日はこれ以上出荷できません。",
    units: "数量を入力してください。",
    too_big: "この輸送手段で一度に運べる量を超えています。",
    full: "契約に必要な数を超えています。",
    insufficient: "運賃を払う、自由に使えるTIDEが足りません。",
    nothing: "倉庫の品が足りません。",
    not_ready: "まだ何も到着していません。",
    treasury_empty: "現在リザーブは空です。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<FreightError, string>,
};
