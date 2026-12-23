import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ko: EstateStrings = {
  n,
  title: "부동산과 레벨",
  short: "부동산",
  intro: (pct, max) => `건물을 한 레벨씩 올리세요. 레벨마다 단독 주택나 초고층 빌딩의 하루 수입이 +${pct}% 늘며, 최고 레벨은 ${max}입니다. 구역이 성장해도 이익입니다. 마을, 도시, 대도시에 있는 건물은 더 많이 법니다. 구역을 집과 회사로 채우면 그곳의 모두가 이득을 봅니다.`,
  levelName: ["스탠더드", "리노베이션", "컴포트", "프리미엄", "럭셔리", "아이코닉"],
  districtName: ["개척지", "정착촌", "마을", "도시", "대도시"],
  kind: { cottage: "단독 주택", tower: "초고층 빌딩" } as Record<string, string>,
  floors: (f) => `${f}층`,
  perDay: (v) => `하루 ${v.toFixed(1)} TIDE`,
  base: (v) => `기본 ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v) => `대기 중 ${n(v)} TIDE`,
  up: (p) => `레벨 올리기 · ${n(p)} TIDE`,
  mats: (need, have, depot) => `+ 건축 자재 ${n(need)}개${have > 0 ? ` (보유 ${n(have)})` : ""}${depot && need > have ? `, 나머지는 자재 창고에서 개당 ${depot.toFixed(2)}` : ""}`,
  max: "최고 레벨",
  notReady: "아직 건설 중",
  none: "완공된 건물이 아직 없습니다. 먼저 부지에 단독 주택나 초고층 빌딩을 지으세요.",
  districts: "보너스를 주는 구역",
  noDistricts: "아직 마을이 된 구역이 없습니다. 집과 회사가 구역을 키웁니다.",
  bonusTable: (t, c, m) => `마을 +${t}% · 도시 +${c}% · 대도시 +${m}%`,
  score: (s) => `점수 ${n(s)}`,
  signIn: "내 부동산을 보려면 로그인하세요",
  toast: { up: (l) => `이제 ${l}입니다!` },
  errors: {
    session: "다시 로그인하세요.",
    not_owner: "내 부지가 아닙니다.",
    no_building: "그곳에는 건물이 없습니다.",
    building: "완공될 때까지 기다리세요.",
    max_level: "이미 최고 레벨입니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<EstateError, string>,
};
