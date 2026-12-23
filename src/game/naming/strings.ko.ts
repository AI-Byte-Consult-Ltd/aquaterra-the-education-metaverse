import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}시간 ${m}분` : m ? `${m}분 ${x}초` : `${x}초`;
};

export const ko: NamingStrings = {
  n,
  span,
  title: "이름 경매",
  short: "이름 경매",
  intro:
    "AquaTerra World 지도에 이름을 남기세요. 매일 몇몇 거리, 섬, 항구가 24시간 동안 경매에 나옵니다. 최고 입찰자는 그곳에 명예 이름을 붙일 권리를 얻고, 그 이름은 모든 주민에게 영원히 보입니다. 주소는 바뀌지 않으며 이름이 그 옆에 표시됩니다.",
  raised: (v) => `국고에 모인 금액: ${n(v)} TIDE`,
  rules: (hours, step, snipe, lead) => `각 경매는 ${hours}시간 동안 열립니다. 새 입찰은 최고가보다 ${step}% 높아야 합니다. 마지막 ${snipe}분 안에 입찰하면 ${snipe}분이 늘어납니다. 다른 사람이 더 높게 입찰하면 내 TIDE는 바로 돌아옵니다. 동시에 최대 ${lead}건까지 선두가 될 수 있습니다. 낙찰금은 국고로 갑니다.`,
  kinds: { street: "거리", island: "섬", port: "항구" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "지금 경매 중",
  endsIn: (s) => `종료까지 ${s}`,
  ending: "마감 중…",
  reserve: (v) => `시작가 ${n(v)} TIDE`,
  top: (v, who) => `${n(v)} TIDE · ${who}`,
  noBids: "아직 입찰 없음",
  bids: (k) => `입찰 ${k}건`,
  youLead: "내가 선두",
  bid: "입찰하기",
  minBid: (v) => `최소 ${n(v)}`,
  showMap: "지도에서 보기",
  free: (v, held) => `사용 가능: ${n(v)} TIDE${held ? ` · 입찰 중: ${n(held)}` : ""}`,
  buyTide: "TIDE 구매",
  toName: "낙찰되었습니다! 이름을 붙여 주세요",
  namePh: "명예 이름(3~28자)",
  save: "이름 붙이기",
  hall: "이름의 전당",
  hallEmpty: "아직 이름이 없습니다. 첫 이름들이 지금 경매되고 있습니다.",
  namedBy: (who) => `이름 붙인 사람: ${who}`,
  waiting: (who) => `낙찰: ${who}, 곧 이름이 정해집니다`,
  clear: "지우기",
  signIn: "입찰하려면 로그인하세요",
  honor: (name, who) => `“${name}” · ${who}님이 붙인 명예 이름`,
  toast: {
    bid: (v) => `${n(v)} TIDE로 입찰했습니다. 행운을 빕니다!`,
    named: (s) => `“${s}” 이름이 지도에 올랐습니다.`,
    cleared: "이름을 지웠습니다.",
  },
  errors: {
    session: "다시 로그인하세요.",
    not_found: "찾을 수 없습니다.",
    closed: "이 경매는 끝났습니다.",
    low: "입찰가가 최소 금액보다 낮습니다.",
    limit: "선두가 될 수 있는 경매 수를 모두 채웠습니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    name: "문자, 숫자, 공백, - 와 ' 로 3~28자를 쓰세요(링크와 상표명 불가).",
    named: "이미 이름이 있습니다.",
    taken: "이미 지도에 있는 이름입니다.",
    forbidden: "창립자만 할 수 있습니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<NamingError, string>,
};
