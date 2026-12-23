import type { HandleError } from "./api";
import type { HandleStrings } from "./strings";

export const ko: HandleStrings = {
  label: "내 @핸들",
  hint: "고유한 이름으로 영문자, 숫자, _를 쓸 수 있습니다(3~20자). 주민들이 이것으로 Tide를 보냅니다.",
  pickTitle: "@핸들을 정하세요",
  pickIntro: "이름은 겹칠 수 있지만 @핸들은 겹칠 수 없습니다. 다른 주민이 이것으로 나를 찾고 Tide를 보냅니다.",
  suggested: "이름을 바탕으로 만들었습니다. 그대로 쓰거나 직접 입력하세요.",
  autoNote: "이름으로 만들었습니다. 한 번은 무료로 바꿀 수 있습니다.",
  nextChange: (date) => `다음 변경 가능일: ${date}`,
  checking: "확인 중…",
  free: (h) => `@${h} 사용 가능`,
  save: "저장",
  saved: "저장됨",
  keep: "이대로 계속",
  changed: (h) => `핸들이 @${h}(으)로 바뀌었습니다`,
  searchHint: "@핸들 또는 이름 입력",
  noMatches: "주민을 찾을 수 없습니다",
  errors: {
    session: "세션이 종료되었습니다. 다시 로그인하세요.",
    format: "영문자, 숫자, _로 3~20자를 쓰세요(처음과 끝에는 _ 불가).",
    reserved: "예약된 핸들입니다.",
    taken: "이미 사용 중인 핸들입니다. 다른 것을 써 보세요.",
    too_soon: "최근에 핸들을 바꿨습니다. 잠시 기다려 주세요.",
    network: "연결에 문제가 있습니다. 인터넷을 확인하고 다시 시도하세요.",
  } satisfies Record<HandleError, string>,
};
