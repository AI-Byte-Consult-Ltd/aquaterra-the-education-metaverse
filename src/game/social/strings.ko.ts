import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "방금" : s < 3600 ? `${Math.floor(s / 60)}분` : s < 86400 ? `${Math.floor(s / 3600)}시간` : `${Math.floor(s / 86400)}일`;
};

export const ko: SocialStrings = {
  n,
  ago,
  title: "도시 광장",
  short: "도시 광장",
  intro:
    "이웃을 만나 보세요. 도시 채팅이나 구역 방에서 이야기하고, 부지를 방문해 방명록을 남기고, 마음에 드는 곳에 좋아요를 누르세요.",
  tabs: { chat: "채팅", visit: "방문과 방명록", mine: "내 방명록" } as Record<string, string>,
  city: "도시 전체",
  district: (d: string) => d,
  placeholder: "좋은 말을 남겨 보세요…",
  send: "보내기",
  noMessages: "아직 메시지가 없습니다. 대화를 시작해 보세요.",
  report: "신고",
  reported: "신고함",
  remove: "삭제",
  chatRules: (max) => `텍스트만, 최대 ${max}자, 링크 불가. 신고가 3건이면 메시지가 숨겨집니다.`,
  visitIntro: (tide, per) => `우리 구역의 부지를 방문해 방명록을 남기세요. 하나마다 주인이 리저브에서 ${n(tide)} TIDE를 받습니다. 하루 최대 ${per}번.`,
  signsToday: (k, max) => `오늘 방명록 ${k}/${max}`,
  notePh: "메모 남기기",
  sign: "남기기",
  signed: "오늘 남김",
  likes: (k: number) => `${n(k)}`,
  visits: (k) => `방문 ${n(k)}회`,
  owner: (o) => `주인: ${o}`,
  popular: "좋아요가 많은 부지",
  noPopular: "아직 좋아요가 없습니다.",
  nothingToVisit: "아직 여기에는 방문할 이웃 부지가 없습니다.",
  mineIntro: (v, l) => `내 부지: 방문자 ${n(v)}명 · 좋아요 ${n(l)}개`,
  noGuests: "아직 아무도 방명록을 남기지 않았습니다.",
  myPlots: "내 부지",
  signIn: "참여하려면 로그인하세요",
  toast: { signed: "방명록을 남겼습니다. 주인이 보게 됩니다.", liked: "좋아요 누름", unliked: "좋아요를 취소했습니다", reported: "신고했습니다. 고맙습니다." },
  errors: {
    session: "다시 로그인하세요.",
    not_found: "찾을 수 없습니다.",
    own: "내 부지입니다.",
    limit: "오늘은 더 남길 수 없습니다.",
    link: "링크는 쓸 수 없습니다.",
    empty: "먼저 내용을 쓰세요.",
    slow: "조금만 천천히 해 주세요.",
    signed: "오늘은 이미 남겼습니다.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<SocialError, string>,
};
