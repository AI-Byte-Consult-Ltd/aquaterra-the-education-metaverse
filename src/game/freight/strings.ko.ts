import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`;
};

export const ko: FreightStrings = {
  n,
  span,
  title: "도시 화물",
  short: "화물",
  intro:
    "세계를 오가는 대량 화물입니다. 매일 구역들이 화물 계약을 올립니다. 한 가지 물품을 대량으로 필요로 하고 리저브 가격보다 높게 쳐줍니다. 회사나 농장이 있는 구역에서 보내세요. 기차와 페리는 싸지만 양쪽에 역이나 항구가 있어야 하므로 철로와 부두 옆 공장이 유리합니다.",
  tabs: { contracts: "계약", shipments: "운송" } as Record<string, string>,
  mode: { truck: "트럭", train: "화물 열차", ferry: "화물 페리" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed, rate, max) => `시속 ${n(speed)}칸 · 100칸당 가치의 ${rate}% · 최대 ${n(max)}개`,
  needs: { truck: "도로, 같은 땅", train: "양쪽에 역 필요", ferry: "양쪽에 항구 필요" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s) => `새 계약까지 ${s}`,
  moved: (u) => `이번 주 운송량 ${n(u)}개`,
  ship: "보내기",
  from: "보낸 곳",
  by: "운송 수단",
  units: "수량",
  noOrigin: "회사나 농장이 있는 구역에서만 보낼 수 있습니다. 먼저 산업이나 농장에서 시작하세요.",
  noRoute: "여기서 가는 노선이 없습니다. 이어진 땅도, 역도, 항구도 없습니다.",
  estimate: (pay, fee, h) => `배송 시 ≈ ${pay.toFixed(1)} TIDE · 운임 ${n(fee)} TIDE · ${h.toFixed(1)}시간`,
  have: (u) => `보유 ${n(u)}`,
  full: "자리 없음",
  today: (k, max) => `오늘 운송 ${k}/${max}`,
  hubShare: (p) => `기차나 페리 운임의 ${p}%는 출발하는 역이나 항구의 소유자에게 갑니다.`,
  shipments: "내 운송",
  none: "아직 운송이 없습니다.",
  arrives: (s) => `도착까지 ${s}`,
  arrived: "도착",
  paid: (v) => `${n(v)} TIDE 받음`,
  unload: "하역하고 대금 받기",
  earned: (v) => `화물 수익: ${n(v)} TIDE`,
  signIn: "화물을 보내려면 로그인하세요",
  toast: {
    sent: (h, fee) => `운송 중 · ${h.toFixed(1)}시간 · 운임 ${n(fee)} TIDE`,
    delivered: (k, v) => `${k}건 배송 완료 · ${n(v)} TIDE`,
  },
  errors: {
    session: "다시 로그인하세요.",
    not_found: "그 계약은 이미 사라졌습니다.",
    mode: "그 노선은 이 구역들을 잇지 않습니다.",
    origin: "회사나 농장이 있는 구역을 고르세요.",
    limit: "오늘은 더 보낼 수 없습니다.",
    units: "몇 개인가요?",
    too_big: "이 운송 수단으로 한 번에 보내기에는 너무 많습니다.",
    full: "계약에 필요한 양보다 많습니다.",
    insufficient: "운임을 낼 자유 TIDE가 부족합니다.",
    nothing: "창고에 물품이 부족합니다.",
    not_ready: "아직 도착한 것이 없습니다.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<FreightError, string>,
};
