import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`;
};

export const ko: GarageStrings = {
  n,
  span,
  title: "차고와 무역로",
  short: "차고와 무역로",
  intro:
    "나만의 바퀴, 돛, 날개. 창고의 물품을 다른 구역으로 실어 가 거리만큼 더 비싸게 팔거나, 오늘의 레이스에 나가 상금 풀을 차지하세요.",
  tabs: { garage: "차고", routes: "무역로", race: "레이스" } as Record<string, string>,
  vehicle: { scooter: "스쿠터", car: "스포츠카", truck: "트럭", yacht: "요트", jet: "전용기", sleigh: "썰매" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v) => `시속 ${n(v)}칸`,
  hold: (v) => `적재량 ${n(v)}개`,
  noRace: "레이스 불가",
  buy: (p) => `구매 · ${n(p)} TIDE`,
  owned: "내 차고에 있음",
  routesIntro: (base, per, max, wanted) => `창고의 물품을 싣고 지금 있는 곳에서 다른 구역으로 가세요. 그곳에서는 리저브 가격 +${base}%에 ${per}칸마다 1%(최대 +${max}%)가 더해지고, 그 구역이 오늘 원하는 물품은 +${wanted}% 더 받습니다.`,
  from: (d) => `출발: ${d}`,
  needVehicle: "먼저 차고에서 탈것을 사세요.",
  emptyStore: "창고가 비어 있습니다. 농장에서 수확하거나 바다에서 물고기를 잡아 오세요.",
  pickVehicle: "탈것",
  pickGood: "물품",
  pickUnits: "수량",
  pickTo: "목적지",
  wanted: "오늘 인기",
  premium: (p: number) => `+${p}%`,
  estimate: (v, h) => `도착 시 ≈ ${v.toFixed(2)} TIDE · ${h.toFixed(1)}시간`,
  go: "보내기",
  runs: "운행 중",
  arrives: (s) => `도착까지 ${s}`,
  arrived: "도착",
  sold: (v) => `${n(v)} TIDE에 판매`,
  unload: "내려서 팔기",
  today: (k, max) => `오늘 운행 ${k}/${max}`,
  earned: (v) => `무역로 수입: ${n(v)} TIDE`,
  raceIntro: (fee, bonus) => `하루 한 번 레이스가 열립니다. ${n(fee)} TIDE로 탈것 하나를 출전시키면 하루가 끝날 때(UTC) 경주합니다. 속도가 중요하지만 운도 따릅니다. 상금은 풀의 60% / 25% / 15%이며, 우승자에게는 리저브가 ${n(bonus)} TIDE를 더 줍니다.`,
  pool: (v) => `상금 풀: ${n(v)} TIDE`,
  startsIn: (s) => `레이스까지 ${s}`,
  enter: (k) => `${k} 출전`,
  entered: (k) => `출전 중: ${k}`,
  runners: "출전자",
  noRunners: "아직 아무도 출전하지 않았습니다. 첫 번째가 되어 보세요.",
  last: (d) => `지난 레이스 · ${d}`,
  won: (v) => `레이스 상금: ${n(v)} TIDE`,
  signIn: "운전하려면 로그인하세요",
  toast: {
    bought: "탈것이 차고에 들어왔습니다.",
    started: (h) => `출발했습니다 · ${h.toFixed(1)}시간`,
    delivered: (k, v) => `배송 ${k}건을 ${n(v)} TIDE에 팔았습니다`,
    entered: "출전 등록 완료. 행운을 빕니다!",
  },
  errors: {
    session: "다시 로그인하세요.",
    not_found: "찾을 수 없습니다.",
    owned: "이미 가지고 있습니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    no_vehicle: "먼저 그 탈것이 필요합니다.",
    busy: "그 탈것은 운행 중입니다.",
    limit: "오늘은 더 운행할 수 없습니다.",
    units: "몇 개인가요?",
    hold: "적재량을 초과했습니다.",
    nothing: "창고에 물품이 부족합니다.",
    not_ready: "아직 도착한 것이 없습니다.",
    no_race: "제트기는 레이스에 나갈 수 없습니다.",
    entered: "이미 오늘 레이스에 등록했습니다.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<GarageError, string>,
};
