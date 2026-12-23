import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`;
};

export const ko: StormStrings = {
  n,
  span,
  title: "폭풍 감시",
  short: "폭풍 감시",
  intro: (days) => `${days}일마다 바다에서 폭풍이 몰려옵니다. 온 도시가 함께 대비합니다. 모래주머니, 방파제, 최대로 밝힌 등대. 폭풍이 지나가면 리저브가 각자 낸 만큼 돌려주고, 도시가 버텨 냈다면 더 줍니다.`,
  heading: (name) => `폭풍 ${name}`,
  heads: (d) => `${d} 쪽으로 이동 중`,
  passesIn: (s) => `통과까지 ${s}`,
  progress: (p, t) => `${n(p)} / ${n(t)}점`,
  helpers: (k) => `도운 사람 ${k}명`,
  held: "목표 달성: 도시가 버텨 냅니다!",
  help: "돕는 방법",
  shift: "근무 서기",
  shiftDone: "오늘 근무를 마쳤습니다. 내일 다시 오세요.",
  shiftNote: "무료, 하루 한 번.",
  give: "물품 보내기",
  giveNote: "창고에서 보냅니다. 리저브 가격 1 TIDE마다 1점이며, 물품은 국가 재고로 갑니다.",
  fund: "방어 기금",
  fundNote: "국고에 TIDE를 냅니다. 1 TIDE에 1점.",
  emptyStore: "창고가 비어 있습니다.",
  units: "수량",
  amount: "TIDE",
  send: "보내기",
  points: (v) => `+${n(v)}점`,
  rewards: "보상",
  rewardList: (pct, tide, top) => [
`낸 만큼 도시의 달성률(최대 100%)을 곱해 리저브가 돌려줍니다.`,
`근무도 같은 방식으로 1점에 ${n(tide)} TIDE를 줍니다.`,
`목표를 달성하면 +${n(pct)}%를 더 주고, 가장 많이 도운 세 명은 ${top.map(n).join(" / ")} TIDE를 추가로 받습니다.`,
`지은 것은 아무것도 망가지지 않습니다. 목표를 놓치면 보상이 적어질 뿐입니다.`,
],
  you: (p) => `이번 폭풍에서 도운 점수: ${n(p)}점`,
  earned: (v) => `폭풍에서 번 금액: ${n(v)} TIDE`,
  last: (name, p, place, tide) => `지난 폭풍 ${name}: ${n(p)}점, ${place}위, ${n(tide)} TIDE`,
  top: "가장 많이 도운 사람",
  noTop: "아직 아무도 돕지 않았습니다. 첫 번째가 되어 보세요.",
  past: "지난 폭풍",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "버텨 냄",
  missedShort: "일부 버텨 냄",
  paid: (v) => `${n(v)} TIDE 지급`,
  weathered: (k) => `이겨 낸 폭풍: ${k}`,
  signIn: "도우려면 로그인하세요",
  toast: { added: (p) => `도시에 +${n(p)}점` },
  errors: {
    session: "다시 로그인하세요.",
    not_found: "찾을 수 없습니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    units: "몇 개를 보낼까요?",
    nothing: "창고에 물품이 부족합니다.",
    shift_done: "오늘은 이미 근무했습니다.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<StormError, string>,
};
