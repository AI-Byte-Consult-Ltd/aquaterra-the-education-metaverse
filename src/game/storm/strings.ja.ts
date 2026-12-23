import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
};

export const ja: StormStrings = {
  n,
  span,
  title: "嵐の見張り",
  short: "嵐の見張り",
  intro: (days) => `${days}日ごとに海から嵐がやって来ます。土のう、防波堤、灯台の全力照射。都市全体で力を合わせて備えます。嵐が去るとリザーブが提供した分を返し、都市が守り切れば上乗せもあります。`,
  heading: (name) => `嵐「${name}」`,
  heads: (d) => `${d}へ接近中`,
  passesIn: (s) => `通過まで${s}`,
  progress: (p, t) => `${n(p)} / ${n(t)}ポイント`,
  helpers: (k) => `協力者${k}人`,
  held: "目標達成！都市は持ちこたえます！",
  help: "協力する方法",
  shift: "当番に入る",
  shiftDone: "今日の当番は終わりました。また明日どうぞ。",
  shiftNote: "無料、1日1回。",
  give: "品物を送る",
  giveNote: "倉庫から送ります。リザーブ価格1 TIDEにつき1ポイント。品物は国の在庫に入ります。",
  fund: "防災基金",
  fundNote: "国庫にTIDEを寄付。1 TIDEで1ポイント。",
  emptyStore: "倉庫は空です。",
  units: "数量",
  amount: "TIDE",
  send: "送る",
  points: (v) => `+${n(v)}ポイント`,
  rewards: "報酬",
  rewardList: (pct, tide, top) => [
`提供した分は、都市の達成率(最大100%)をかけてリザーブから戻ります。`,
`当番も同じ方法で1ポイント${n(tide)} TIDEが支払われます。`,
`目標を達成すると+${n(pct)}%が上乗せされ、貢献度上位3人はさらに${top.map(n).join(" / ")} TIDEを受け取ります。`,
`建てたものが壊れることはありません。目標に届かなくても、報酬が少なくなるだけです。`,
],
  you: (p) => `今回の嵐での貢献: ${n(p)}ポイント`,
  earned: (v) => `嵐で得た報酬: ${n(v)} TIDE`,
  last: (name, p, place, tide) => `前回の嵐「${name}」: ${n(p)}ポイント、${place}位、${n(tide)} TIDE`,
  top: "貢献度上位",
  noTop: "まだ誰も協力していません。最初の一人になりましょう。",
  past: "過去の嵐",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "守り切った",
  missedShort: "一部守れた",
  paid: (v) => `${n(v)} TIDE支払い済み`,
  weathered: (k) => `乗り越えた嵐: ${k}`,
  signIn: "協力するにはサインインしてください",
  toast: { added: (p) => `都市に+${n(p)}ポイント` },
  errors: {
    session: "もう一度サインインしてください。",
    not_found: "見つかりません。",
    insufficient: "自由に使えるTIDEが足りません。",
    units: "何個送りますか？",
    nothing: "倉庫の品が足りません。",
    shift_done: "今日はすでに当番を終えています。",
    treasury_empty: "現在リザーブは空です。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<StormError, string>,
};
