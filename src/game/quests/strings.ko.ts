import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ko: QuestsStrings = {
  tide,
  title: "NICS AI의 퀘스트",
  short: "퀘스트",
  backToWorld: "세계로 돌아가기",
  intro:
    "매일 UTC 자정에 도시의 두뇌 NICS AI가 AquaTerra에서 있었던 일을 살펴 새 퀘스트를 씁니다. 발길이 뜸한 곳, 잘 하지 않는 게임, 시민을 기다리는 결정 등입니다. 보상은 NICS AI 기금에서 나옵니다.",
  signIn: "퀘스트를 하고 보상을 받으려면 로그인하세요.",
  quest: (q) => {
switch (q.id) {
case "visit":
return { title: `${q.districtName} 방문하기`, how: "자동차, 기차, 페리, 비행기로 이동하세요. 이미 그 구역에 있어도 인정됩니다." };
case "play":
return { title: `${q.title} 플레이하기`, how: `${q.districtName}, ${q.address}에 있는 NICS AI의 임시 어트랙션입니다. 부지로 가서 한 번 플레이하세요(이기든 지든 상관없음).` };
case "civic":
return { title: "의견 내기", how: `연방에서 제안 ${n(q.open)}건이 기다리고 있습니다. 오늘 청원에 서명하거나 투표하세요.` };
case "ride":
return { title: `${{ train: "기차", ferry: "페리", plane: "비행기" }[q.mode]} 타기`, how: `오늘 ${{ train: "기차", ferry: "페리", plane: "비행기" }[q.mode]}로 한 번 이상 이동하세요.` };
case "ask":
return { title: questionOf(q.topic), how: "기회는 한 번뿐입니다. 답은 연방 페이지에 있습니다." };
}
},
  reward: (v) => (v > 0 ? `+${tide(v)}` : "오늘은 보상 없음"),
  claim: "받기",
  claimed: "받음",
  done: "완료",
  todo: "할 일",
  go: "가기",
  rightAnswer: "정답!",
  wrongAnswer: "아쉽습니다. 내일 다시 오세요.",
  paid: (v, tax) => `지갑에 +${tide(v - tax)} (소득세 ${tide(tax)}는 국고로)`,
  fundEmpty: "완료! 오늘 NICS AI 기금이 모두 쓰여 이번에는 보상이 없습니다. 내일 새 퀘스트와 보상이 있습니다.",
  fund: "NICS AI 기금",
  fundNote: "국가 급여 중 NICS AI의 몫으로 매일 채워집니다. 퀘스트와 미니게임 보상에 쓰입니다.",
  potLeft: "오늘 남은 금액",
  people: "오늘 보상받은 시민",
  resets: (iso) => `새 퀘스트까지 ${hoursTo(iso)}`,
  tax: (p) => `보상은 소득이므로 소득세 ${p}%가 국고로 갑니다.`,
  why: "NICS AI가 이것을 고른 이유",
  journal: "NICS AI의 일지",
  journalLine: (pot, paid, people) => `책정 ${tide(pot)}, 시민 ${n(people)}명에게 ${tide(paid)} 지급`,
  errors: {
    session: "다시 로그인하세요.",
    quest: "이 퀘스트는 오늘 목록에 없습니다.",
    not_ready: "아직 완료하지 않았습니다.",
    claimed: "이미 받았습니다.",
    answered: "오늘 이미 답했습니다.",
    choice: "답을 하나 고르세요.",
    action: "문제가 발생했습니다.",
    network: "연결에 문제가 있습니다. 인터넷을 확인하고 다시 시도하세요.",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "AquaTerra의 시민은 몇 명일까요?",
    districts: "연방에는 구역이 몇 곳일까요?",
    council: "First Light 평의회에서 채워진 의석은 몇 석일까요?",
    treasury: "국고에는 TIDE가 얼마나 있을까요?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}시간 ${m}분` : `${m}분`;
};
