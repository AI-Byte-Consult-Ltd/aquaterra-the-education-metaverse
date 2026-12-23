import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const ko: OrbitStrings = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "세계로 돌아가기",
  intro:
    "AquaTerra 위로 태양계가 돌고 있습니다. 행성, 위성, 소행성에는 10,000개의 채굴권 Milky Way Marvels가 있습니다. 헤리티지 항구를 통해 내 채굴권을 가져와 매일 자원을 캐세요. 캔 자원은 AquaTerra 리저브가 Tide로 사 줍니다.",
  stats: (total, owned, miners) => `채굴권 ${n(total)}개 · 가져온 것 ${n(owned)}개 · 채굴자 ${n(miners)}명`,
  notLoaded: "NFT 기록으로 별자리 지도를 그리는 중입니다. 몇 분 뒤 다시 오세요.",
  tapHint: "행성을 탭하면 위성과 채굴권을 볼 수 있습니다.",
  sun: "태양",
  belt: "소행성대",
  outer: "외태양계",
  bodies: (k) => `천체 ${n(k)}개`,
  claims: (k) => `채굴권 ${n(k)}개`,
  home: (k) => `가져옴 ${n(k)}개`,
  rarity: (r) => RARITY[r] ?? "",
  free: "아직 체인에 있음",
  yours: "내 것",
  resources: "자원",
  perUnit: (p) => `개당 ${p} TIDE`,
  bring: "채굴권 가져오기",
  bringNote: "Milky Way Marvels NFT가 있나요? 헤리티지 항구에서 지갑을 연결하고 교환하면 이곳에서 같은 채굴권이 됩니다.",
  mine: "내 채굴권",
  mineAll: "모두 채굴",
  minedToday: "오늘 채굴함",
  perDay: (u, res) => `하루 ${res} ${n(u)}개`,
  noClaims: "아직 채굴권이 없습니다.",
  hold: "내 화물칸",
  holdEmpty: "화물칸이 비어 있습니다. 채굴해서 채우세요.",
  sell: "팔기",
  worth: (v) => `가치 ${tide(v)}`,
  mined: (k) => `채굴권 ${n(k)}개를 채굴했습니다. 자원은 화물칸에 있습니다.`,
  sold: (units, res, t, tax) => `${res} ${n(units)}개를 ${tide(t)}에 팔았습니다. 소득세 ${tax}%는 국고로 갑니다.`,
  resets: (iso) => `다음 채굴까지 ${hoursTo(iso)}`,
  history: "최근 활동",
  logMine: (u, res) => `채굴: ${res} ${n(u)}개`,
  logSell: (u, res, t) => `판매: ${res} ${n(u)}개, ${tide(t)}`,
  signIn: "채굴권을 보고 채굴하려면 로그인하세요.",
  soon: "다음 예정: Skyport에서 떠나는 탐험.",
  close: "닫기",
  errors: {
    session: "다시 로그인하세요.",
    not_found: "이 천체는 지도에 없습니다.",
    mined_today: "오늘은 모든 채굴권을 채굴했습니다. 내일 다시 오세요.",
    no_claims: "아직 채굴권이 없습니다. 헤리티지 항구에서 가져오세요.",
    nothing: "화물칸에 이 자원이 없습니다.",
    units: "그만큼 가지고 있지 않습니다.",
    too_little: "팔기에는 너무 적습니다. 1 TIDE가 되지 않습니다.",
    action: "문제가 발생했습니다.",
    network: "연결에 문제가 있습니다. 인터넷을 확인하고 다시 시도하세요.",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}시간 ${m}분` : `${m}분`;
};
