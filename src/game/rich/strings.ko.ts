import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ko: RichStrings = {
  tide,
  title: "부자 주민 순위",
  intro:
    "AquaTerra World의 모든 주민을 Tide 순자산 순으로 보여 줍니다. 도시 장부의 실시간 기록이며 추정치는 없습니다.",
  formula: "순자산 = 지갑의 TIDE + 토지(구매가) + 건물에 들인 돈 + 구매한 교통 시설(역, 항구, 공항, 도로) + 은행 예금 − 남은 은행 빚.",
  rank: "#",
  resident: "주민",
  worth: "순자산",
  tide_: "TIDE",
  land: "토지",
  buildings: "건물",
  bank: "은행",
  unnamed: "이름 없는 주민",
  founder: "창립자",
  plots: (k) => `부지 ${n(k)}개`,
  houses: (k) => `${n(k)}채 건설`,
  debt: (v) => `빚 ${tide(v)}`,
  transport: (v, n) => `교통 ${tide(v)} · 노선 ${n}개`,
  deposit: (v) => `예금 ${tide(v)}`,
  total: (k) => `재산이 있는 주민 ${n(k)}명`,
  updated: (at) => `업데이트: ${new Date(at).toLocaleString("ko", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "아직 아무도 가진 것이 없습니다. 첫 번째가 되어 보세요.",
  error: "장부가 지금 응답하지 않습니다. 1분 뒤 다시 시도하세요.",
  retry: "다시 시도",
  join: "주민 되기",
  join2: "이메일로 가입하고 1,000 TIDE를 받아 첫 부지를 사세요.",
  world: "세계 열기",
  back: "세계로 돌아가기",
};
