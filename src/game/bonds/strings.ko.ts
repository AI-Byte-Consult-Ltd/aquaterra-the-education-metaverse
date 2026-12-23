import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`;
};

export const ko: BondStrings = {
  n,
  span,
  title: "사무소와 채권",
  short: "사무소와 채권",
  intro:
    "믿는 구역을 후원하세요. 채권으로 구역에 TIDE를 빌려주면 이자와 함께 돌려받고, 사무소를 열면 구역의 활기로 매일 수입을 얻습니다. 사무소가 있는 구역이 많을수록 네트워크가 강해집니다.",
  tabs: { bonds: "구역 채권", offices: "사무소" } as Record<string, string>,
  total: (v) => `구역 후원 총액 ${n(v)} TIDE`,
  bondsIntro: (unit, max) => `채권은 ${n(unit)} TIDE 단위로, 한 번에 ${n(max)} TIDE까지 살 수 있습니다. 돈은 리저브로 들어가 구역을 짓는 데 쓰이고, 만기에 이자와 함께 돌려받습니다. 중도 상환은 없습니다.`,
  district: "구역",
  amount: "금액(TIDE)",
  term: "기간",
  termOpt: (d, r) => `${d}일 · ${r}%`,
  coupon: (v) => `이자 ${n(v)} TIDE`,
  buy: "채권 사기",
  mine: "내 채권",
  outstanding: (v, max) => `채권 ${n(v)} / ${n(max)} TIDE`,
  matures: (s) => `만기까지 ${s}`,
  matured: "만기",
  repaid: "상환됨",
  redeem: "만기 채권 받기",
  coupons: (v) => `받은 이자: ${n(v)} TIDE`,
  backed: "후원이 가장 많은 구역",
  officesIntro: (price, seats, base, pct, max, net, netMax, cap) => `사무소는 ${n(price)} TIDE이며 구역당 하나, 구역마다 자리는 ${seats}개입니다. 하루 ${n(base)} TIDE에 더해 그 구역 채권의 ${pct}%를 매일 법니다(하루 최대 ${n(max)}). 네트워크에 구역이 하나 늘 때마다 모든 사무소 수입이 +${net}%(최대 +${netMax}%). 수입은 최대 ${cap}일치까지 쌓입니다.`,
  myOffices: "내 사무소",
  perDay: (v) => `${v.toFixed(2)} TIDE/일`,
  pending: (v) => `받을 금액 ${n(v)}`,
  earned: (v) => `사무소 수입: ${n(v)} TIDE`,
  collect: "받기",
  seats: (k, max) => `자리 ${k}/${max}`,
  open: (p) => `사무소 열기 · ${n(p)}`,
  yours: "내 사무소",
  full: "자리 없음",
  signIn: "투자하려면 로그인하세요",
  toast: {
    bought: "채권을 샀습니다. 구역이 감사드립니다.",
    redeemed: (k, v) => `채권 ${k}건 상환: ${n(v)} TIDE`,
    opened: "사무소를 열었습니다. 구역에 오신 것을 환영합니다!",
    collected: (v) => `${n(v)} TIDE를 받았습니다`,
  },
  errors: {
    session: "다시 로그인하세요.",
    not_found: "찾을 수 없습니다.",
    term: "7일, 14일, 28일 중에서 고르세요.",
    units: "100 TIDE 단위로 입력하세요.",
    limit: "채권 보유 한도를 넘었습니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    not_ready: "아직 준비된 것이 없습니다.",
    owned: "이미 그곳에 사무소가 있습니다.",
    full: "그 구역의 자리가 모두 찼습니다.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<BondError, string>,
};
