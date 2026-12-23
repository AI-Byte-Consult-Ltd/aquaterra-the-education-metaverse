import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const ko: ResidentsStrings = {
  avatarTitle: "내 아바타",
  chooseAvatar: "아바타 고르기",
  avatarIntro: "다른 주민이 지도에서 보는 내 모습입니다. 프로필에서 언제든 바꿀 수 있습니다.",
  styles: {
    drop: "물방울",
    explorer: "탐험가",
    builder: "건설자",
    sailor: "선원",
    scholar: "학자",
    pilot: "조종사",
    diver: "잠수부",
    robot: "로봇",
    astronaut: "우주비행사",
    wisp: "도깨비불",
  } satisfies Record<AvatarStyle, string>,
  colour: "색",
  visible: "지도에서 다른 주민에게 나를 표시",
  visibleHint: "끄면 다른 사람에게 지도에서 보이지 않습니다. 나에게는 계속 보입니다.",
  save: "아바타 저장",
  saving: "저장 중…",
  saved: "저장됨",
  next: "다음",
  skip: "지금은 건너뛰기",
  online: (n) => `접속 중인 주민 ${n.toLocaleString("en")}명`,
  recent: (n) => `최근 3일간 주민 ${n.toLocaleString("en")}명`,
  aloneNow: "지금 접속 중인 다른 주민이 없습니다",
  showResidents: "주민 보기",
  hideResidents: "주민 숨기기",
  residentAway: "자리 비움",
  errors: {
    session: "세션이 종료되었습니다. 다시 로그인하세요.",
    style: "아바타를 하나 고르세요.",
    hue: "색을 하나 고르세요.",
    action: "할 수 없습니다.",
    network: "연결에 문제가 있습니다. 인터넷을 확인하고 다시 시도하세요.",
  } satisfies Record<ResidentsError, string>,
};
