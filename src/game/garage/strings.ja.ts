import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
};

export const ja: GarageStrings = {
  n,
  span,
  title: "ガレージと交易路",
  short: "ガレージと交易路",
  intro:
    "自分だけの車、帆、翼。倉庫の品をほかの地区へ運んで距離に応じた上乗せ価格で売ったり、今日のレースに出て賞金プールを狙いましょう。",
  tabs: { garage: "ガレージ", routes: "交易路", race: "レース" } as Record<string, string>,
  vehicle: { scooter: "スクーター", car: "スポーツカー", truck: "トラック", yacht: "ヨット", jet: "プライベートジェット", sleigh: "そり" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v) => `時速${n(v)}マス`,
  hold: (v) => `積載量 ${n(v)}個`,
  noRace: "レース不可",
  buy: (p) => `購入 · ${n(p)} TIDE`,
  owned: "ガレージにあります",
  routesIntro: (base, per, max, wanted) => `倉庫の品を積み、今いる場所から別の地区へ運びます。現地ではリザーブ価格+${base}%、さらに${per}マスごとに1%(最大+${max}%)で売れ、その日その地区が求めている品には+${wanted}%が加わります。`,
  from: (d) => `出発地: ${d}`,
  needVehicle: "まずガレージで乗り物を買いましょう。",
  emptyStore: "倉庫は空です。農場で収穫するか、海で漁をしましょう。",
  pickVehicle: "乗り物",
  pickGood: "品物",
  pickUnits: "数量",
  pickTo: "目的地",
  wanted: "本日の注目品",
  premium: (p: number) => `+${p}%`,
  estimate: (v, h) => `到着時 約${v.toFixed(2)} TIDE · ${h.toFixed(1)}時間`,
  go: "送る",
  runs: "輸送中",
  arrives: (s) => `到着まで${s}`,
  arrived: "到着",
  sold: (v) => `${n(v)} TIDEで売却`,
  unload: "荷降ろしして売る",
  today: (k, max) => `今日の輸送 ${k}/${max}`,
  earned: (v) => `交易路の収入: ${n(v)} TIDE`,
  raceIntro: (fee, bonus) => `レースは1日1回。${n(fee)} TIDEで乗り物を1台エントリーすると、1日の終わり(UTC)に開催されます。速さに加えて運も影響します。賞金はプールの60% / 25% / 15%で、優勝者にはリザーブから${n(bonus)} TIDEが加わります。`,
  pool: (v) => `賞金プール: ${n(v)} TIDE`,
  startsIn: (s) => `レースまで${s}`,
  enter: (k) => `${k}で出場`,
  entered: (k) => `${k}で出場中`,
  runners: "出場者",
  noRunners: "まだ誰もエントリーしていません。一番乗りになりましょう。",
  last: (d) => `前回のレース · ${d}`,
  won: (v) => `レースの獲得賞金: ${n(v)} TIDE`,
  signIn: "運転するにはサインインしてください",
  toast: {
    bought: "乗り物がガレージに入りました。",
    started: (h) => `出発しました · ${h.toFixed(1)}時間`,
    delivered: (k, v) => `${k}件の荷を${n(v)} TIDEで売りました`,
    entered: "エントリー完了。健闘を祈ります！",
  },
  errors: {
    session: "もう一度サインインしてください。",
    not_found: "見つかりません。",
    owned: "すでに持っています。",
    insufficient: "自由に使えるTIDEが足りません。",
    no_vehicle: "先にその乗り物が必要です。",
    busy: "その乗り物は輸送中です。",
    limit: "今日はこれ以上輸送できません。",
    units: "数量を入力してください。",
    hold: "積載量を超えています。",
    nothing: "倉庫の品が足りません。",
    not_ready: "まだ何も到着していません。",
    no_race: "ジェットはレースに出られません。",
    entered: "今日のレースにはすでにエントリー済みです。",
    treasury_empty: "現在リザーブは空です。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<GarageError, string>,
};
