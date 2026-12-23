import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`;
};

export const ko: SeasonStrings = {
  n,
  days,
  title: "시즌",
  short: "시즌 패스",
  seasonName: (k) => `${({ tides: "밀물", embers: "불씨", bloom: "꽃", stars: "별", harvest: "수확", storms: "폭풍", lanterns: "등불", frost: "서리" } as Record<string, string>)[k] ?? k}의 시즌`,
  seasonNo: (s) => `시즌 ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "시즌마다 도시가 미션을 정합니다. 농사, 낚시, 해변 산책, 보물찾기, 여행, 건설 등 실제로 한 모든 일이 인정됩니다. XP를 모아 20레벨까지 오르고 보상을 받으세요. 골드 패스가 있으면 레벨마다 보상이 늘고 NICS 유물도 받습니다.",
  signIn: "시즌에 참여하려면 로그인하세요",
  endsIn: (s) => `종료까지 ${s}`,
  level: (l, max) => `레벨 ${l} / ${max}`,
  xp: (x) => `${n(x)} XP`,
  toNext: (x) => `다음 레벨까지 ${n(x)} XP`,
  maxed: "최고 레벨 달성",
  checkin: (xp) => `일일 출석 · +${xp} XP`,
  checkedIn: "오늘 출석 완료",
  checkins: (c) => `이번 시즌 출석 ${c}회`,
  claimAll: (k) => `보상 ${k}개 받기`,
  nothingToClaim: "받을 보상이 없습니다",
  gold: "골드 패스",
  goldOwned: "골드 패스 사용 중",
  buyGold: (p) => `골드 패스 받기 · ${n(p)} TIDE`,
  goldNote: "모든 레벨에서 TIDE를 더 받고 10레벨과 20레벨에서 NICS 유물을 얻습니다. 최고 레벨에 오르면 본전을 찾습니다.",
  trackFree: "무료",
  trackGold: "금",
  rewardFind: { rare: "희귀 발견물", relic: "NICS 유물" } as Record<string, string>,
  missionsTitle: "시즌 미션",
  missions: {
    harvest: "밭 수확하기",
    haul: "바다에서 잡아 오기",
    comb: "해변 걷기",
    dig: "보물찾기에서 파기",
    travel: "세계 여행하기",
    plot: "부지 사기",
    reserve: "리저브에 작물 팔기",
    set: "박물관 세트 완성하기",
    treasure: "NICS의 보물 찾기",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "완료",
  go: "가기",
  leadersTitle: "시즌 선두",
  noLeaders: "출석하면 시즌 순위에 오릅니다.",
  checkinToast: (xp) => `출석 완료: +${xp} XP`,
  passToast: "골드 패스가 켜졌습니다. 시즌을 즐기세요!",
  claimToast: (k, tide) => `보상 ${k}개를 받았습니다: +${n(tide)} TIDE`,
  findToast: (k) => `그리고 박물관 상자에 발견물 ${k}개`,
  errors: {
    session: "다시 로그인하세요.",
    done: "오늘은 이미 출석했습니다.",
    owned: "이번 시즌 골드 패스를 이미 가지고 있습니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    nothing: "아직 받을 보상이 없습니다.",
    busy: "잠시 후 다시 시도하세요.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "문제가 발생했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } satisfies Record<SeasonError, string>,
};
