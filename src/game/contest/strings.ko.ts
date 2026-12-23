import type { ContestStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

export const ko: ContestStrings = {
  n,
  title: "시즌 컵",
  short: "시즌 컵",
  kicker: "무료 참가 · 상위 3명 시상",
  headline: "조수의 시즌 컵",
  intro:
    "AquaTerra의 첫 번째 대회입니다. 시즌을 즐기세요: 농사, 낚시, 보물찾기, 여행, 토지 구매와 건설. 시즌 미션 완료와 매일 출석마다 XP를 받습니다. 시즌이 끝나면 XP가 가장 많은 주민 세 명이 TIDE와 부지를 받습니다.",
  endsIn: (s) => `종료까지 ${s}`,
  ended: "시즌이 끝났습니다. 수상자는 3일 안에 발표됩니다.",
  prize: (tide, plots) => `${n(tide)} TIDE + 부지 ${plots}개`,
  place: (p) => `${p}위`,
  plotNote: (max) => `상품 부지: 수상자는 ${n(max)} TIDE 이하의 빈 토지 부지를 자유롭게 고릅니다.`,
  howTitle: "참가 방법",
  how: ["로그인하고 시즌 패스를 여세요. 매일 출석을 한 번 하면 참가 완료입니다.", "시즌 미션을 완료하세요: 수확, 낚시, 해변 산책, 발굴, 여행, 부지 구매, 판매, 박물관 세트, 보물.", "매일 출석하세요. 출석할 때마다 XP가 쌓입니다.", "아래 순위표를 확인하세요. 시즌 패스 페이지와 같은 실시간 목록입니다."],
  rulesTitle: "규칙",
  rules: ["참가는 무료입니다. 참가하거나 상을 받기 위해 구매할 필요가 없습니다.", "점수는 시즌 XP만 계산합니다. 골드 패스와 구매한 TIDE는 XP를 늘리지 않으며, 모든 미션은 새 주민이 받는 1,000 TIDE로 할 수 있습니다.", "동점이면 경력 계급이 높은 쪽이, 그다음은 먼저 가입한 주민이 이깁니다.", "한 사람당 계정 하나. AquaTerra 팀 계정도 플레이하지만 상을 받지 않으며, 상은 다음 주민에게 넘어갑니다. 봇과 다중 계정은 실격됩니다.", "상품은 시즌 종료 후 3일 안에 AquaTerra 리저브에서 지급됩니다. 게임 속 TIDE와 부지이며 현금으로 대체할 수 없습니다.", "수상자는 AquaTerra 뉴스 채널과 Threads에서 발표합니다.", "Google, Apple, Microsoft는 이 대회의 후원사가 아니며 관여하지 않습니다."],
  leadersTitle: "실시간 순위표",
  noLeaders: "아직 아무도 출석하지 않았습니다. 첫 번째가 되어 보세요.",
  xp: (x) => `${n(x)} XP`,
  you: (x) => `내 점수: ${n(x)} XP`,
  toSeason: "시즌 패스 열기",
  toMap: "지도에서 토지 찾기",
  toWallet: "TIDE 얻기",
  plotsTitle: "토지가 중요한 이유",
  plots:
    "부지는 게임의 중심입니다. 부지 두 개를 사면 시즌 미션 하나가 완료되고, 모든 부지는 매일 가격의 1%를 벌며, 그 위의 집과 농장은 주간 구역 순위를 끌어올립니다.",
};
