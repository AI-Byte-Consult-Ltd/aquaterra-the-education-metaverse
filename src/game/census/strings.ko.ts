import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`;
};

export const ko: CensusStrings = {
  n,
  span,
  title: "구역 순위",
  short: "구역 순위",
  intro:
    "어느 구역이 가장 활기찰까요? 주인이 있는 부지의 집은 도시 주민을 늘리고, 농장과 공장은 일자리를 만듭니다. 매주 인구 조사가 순위를 기록하며, 1위 구역과 가장 많이 오른 구역의 토지 주인들이 리저브의 상금을 나눠 갖습니다.",
  census: (k) => `제${k}회 조사`,
  nextIn: (s) => `다음 조사까지 ${s}`,
  prizes: (top, rising) => `🥇 1위 구역 ${n(top)} TIDE · 🚀 가장 많이 오른 구역 ${n(rising)} TIDE`,
  lastAwards: "지난 조사",
  award: { top: "1위", rising: "최대 상승" } as Record<string, string>,
  awardLine: (tide, owners) => `토지 주인 ${owners}명에게 ${n(tide)} TIDE`,
  youWon: (all, last) => `인구 조사로 번 금액: ${n(all)} TIDE${last ? `(지난번 ${n(last)})` : ""}`,
  people: "주민",
  jobs: "일자리",
  owners: "주인",
  owned: (p, t) => `소유된 부지 ${n(p)} / ${n(t)}`,
  mine: (k) => `내 소유 ${k}개`,
  levels: ["개척지", "정착촌", "마을", "도시", "대도시"],
  onlyMine: "내 구역",
  all: "모든 구역",
  empty: "집을 짓고 농장과 공장을 열어 구역의 순위를 올리세요.",
  toMap: "지도에서 토지 찾기",
};
