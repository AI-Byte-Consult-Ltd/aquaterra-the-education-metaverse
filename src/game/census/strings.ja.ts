import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
};

export const ja: CensusStrings = {
  n,
  span,
  title: "地区ランキング",
  short: "地区ランキング",
  intro:
    "いちばん活気のある地区はどこでしょう。所有者のいる区画に家が建つと住民が増え、農場や工場は仕事を生みます。毎週の国勢調査で順位が記録され、1位の地区と最も順位を上げた地区の地主がリザーブからの賞金を分け合います。",
  census: (k) => `第${k}回調査`,
  nextIn: (s) => `次の調査まで${s}`,
  prizes: (top, rising) => `🥇 1位の地区に${n(top)} TIDE · 🚀 最も上昇した地区に${n(rising)} TIDE`,
  lastAwards: "前回の調査",
  award: { top: "1位", rising: "最大の上昇" } as Record<string, string>,
  awardLine: (tide, owners) => `地主${owners}人に${n(tide)} TIDE`,
  youWon: (all, last) => `国勢調査での獲得額: ${n(all)} TIDE${last ? `(前回${n(last)})` : ""}`,
  people: "住民",
  jobs: "仕事",
  owners: "所有者",
  owned: (p, t) => `所有済み区画 ${n(p)} / ${n(t)}`,
  mine: (k) => `あなたの所有: ${k}`,
  levels: ["開拓地", "集落", "町", "都市", "大都市"],
  onlyMine: "自分の地区",
  all: "すべての地区",
  empty: "家を建て、農場や工場を始めて、地区の順位を上げましょう。",
  toMap: "地図で土地を探す",
};
