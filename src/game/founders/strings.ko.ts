import type { FoundersStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ko: FoundersStrings = {
  title: "창립 시민",
  short: "창립 시민",
  kicker: "100자리 · 재발행 없음",
  headline: "AquaTerra World의 창립 시민이 되세요",
  intro:
    "AquaTerra World는 작은 독립 팀이 만든 살아 있는 시뮬레이션 세계이며, 그 안에서 자체 AI인 NICS가 자라고 있습니다. 창립 시민은 단 100명뿐입니다. 번호는 영원히 내 것이며 다시 판매되지 않습니다.",
  gets: (tide) => ["결제 도착 순서대로 #1부터 #100까지 번호가 매겨진 자리", "First Light 타워 옆 기념비에 새겨지는 내 이름", "프로필에 영구히 표시되는 창립 시민 배지", `건설을 시작할 ${n(tide)} TIDE, 즉시 지급`],
  honest: "기념비와 배지는 지금 제작 중이며 곧 게임에 추가됩니다. 자리와 번호는 결제가 도착한 순간부터 보장됩니다.",
  left: (l, s) => `${s}자리 중 ${l}자리 남음`,
  soldOut: "100자리가 모두 찼습니다. 창립 시민 여러분, 감사합니다.",
  mine: (k) => `당신은 창립 시민 #${k}입니다. 이 세계를 함께 만들어 주셔서 감사합니다.`,
  payCard: (p) => `카드로 ${p} 결제`,
  payCrypto: (p, c) => `${p} ${c} 결제`,
  signIn: "자리를 잡으려면 로그인하세요",
  waitingCrypto: "암호화폐 주문이 지갑에 열려 있습니다. 거기서 정확한 금액을 보내면 자리가 확정됩니다.",
  toWallet: "지갑 열기",
  storeNote: "자리는 웹사이트에서 판매합니다. 브라우저에서 aquaterra.aibyteconsult.com/founders를 여세요.",
  seatsTitle: "기념비",
  free: "면제",
  failed: "도시에 연결할 수 없습니다. 다시 시도하세요.",
};
