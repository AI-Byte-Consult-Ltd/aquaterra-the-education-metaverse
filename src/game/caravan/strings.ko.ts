import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}시간 ${m}분` : `${m}분`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("ko", { hour: "2-digit", minute: "2-digit" });

export const ko: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "별의 대상단",
  short: "대상단",
  merchant: "자히르 알나즘",
  epithet: "호박빛 별의 상인",
  intro:
    "별 너머 세계에서 상인 자히르 알나즘이 하루에 몇 번 별의 문을 지나 대상단을 이끌고 옵니다. 수확물, 바다 양식장의 수산물, 자원, 재료, Orbit 물품을 사들이고, 그의 세계에 필요한 것은 비싸게 쳐줍니다. 도시 마켓에서는 찾기 힘든 희귀한 물건도 팝니다. 잠시만 머물다 갑니다.",
  here: (leaves) => `자히르가 First Light City에 있습니다 · 출발까지 ${span(leaves)}`,
  away: (next, at) => `대상단은 별 너머에 있습니다 · 다음 도착까지 ${span(next)}(${clock(at)})`,
  banner: (leaves) => `별의 대상단이 도시에 왔습니다 · ${span(leaves)} 남음`,
  bannerSoon: (next) => `별의 대상단 도착까지 ${span(next)}`,
  visit: "대상단 방문하기",
  showOnMap: "지도에 표시",
  schedule: "오늘 도착 시간(내 시간 기준)",
  stays: (m) => `올 때마다 ${m}분 동안 머뭅니다.`,
  greeting: ["그대의 수확에 평화가 있기를, 친구여. 이런 물건을 찾아 내 낙타들이 일곱 하늘을 건넜다오.", "아, First Light의 상인이로군! 창고를 보여 주면 별들의 가격을 보여 드리리다.", "내 세계에서 그대의 밀은 황금이고 강철은 노래라오. 자, 거래합시다."],
  farewell: "등불을 모두 챙겼다오. 별들이 다시 돌아올 때까지.",
  buys: "사들이는 물건",
  buysHint: "그의 세계가 가장 원하는 물건은 더 비싸게 쳐줍니다. 대금은 AquaTerra 리저브에서 나옵니다.",
  sells: "파는 물건",
  sellsHint: "그의 짐에서 나온 희귀한 물건. 재고가 있을 때만 팝니다.",
  wanted: "인기 품목",
  vsReserve: (pct) => (pct >= 0 ? `리저브 대비 +${pct}%` : `리저브 대비 ${pct}%`),
  youHave: (u) => `보유 ${n(u)}`,
  wantsLeft: (u) => `${n(u)}개 더 삽니다`,
  stockLeft: (u) => `재고 ${n(u)}`,
  soldOut: "품절",
  full: "충분히 샀습니다",
  sell: "팔기",
  buy: "사기",
  all: "전체",
  purse: (got, cap) => `이번 방문에서 아직 ${tide(Math.max(0, cap - got))}를 더 지불할 수 있습니다(한도 ${tide(cap)}).`,
  purseCap: (u) => `이번 방문에 남은 돈으로는 최대 ${n(u)}개까지 삽니다.`,
  taxNote: (pct) => `그에게 판 금액의 ${pct}%와 구매할 때의 수입세 ${pct}%는 국고로 갑니다.`,
  free: (v) => `자유 Tide: ${tide(v)}`,
  signIn: "상인과 거래하려면 로그인하세요.",
  storehouse: "내 창고",
  emptyStore: "창고가 비어 있습니다. 먼저 밭을 수확하거나 회사를 운영하세요.",
  deals: "대상단과의 거래",
  noDeals: "아직 거래가 없습니다.",
  dealSell: (q, g, net) => `판매: ${g} ${n(q)} · 받은 금액 ${tide(net)}`,
  dealBuy: (q, g, cost) => `구매: ${g} ${n(q)} · 낸 금액 ${tide(cost)}`,
  soldToast: (q, g, net, tax) => `${g} ${n(q)}개를 ${tide(net)}에 팔았습니다(세금 ${tide(tax)}는 국고로)`,
  boughtToast: (q, g, cost, tax) => `${g} ${n(q)}개를 ${tide(cost)} + 수입세 ${tide(tax)}에 샀습니다`,
  traders: (k) => `이번 방문에 거래한 주민 ${n(k)}명`,
  farm: "농장과 마켓",
  errors: {
    session: "다시 로그인하세요.",
    away: "대상단이 떠났습니다. 다음에 도착할 때 다시 오세요.",
    good: "이 물건은 거래하지 않습니다.",
    units: "수량을 확인하세요.",
    nothing: "창고에 수량이 부족합니다.",
    demand: "이번 방문에서는 이 물건을 원하는 만큼 모두 샀습니다.",
    purse: "이번 방문에 줄 수 있는 돈을 모두 냈습니다.",
    too_little: "너무 적어서 1 TIDE가 되지 않습니다.",
    not_sold: "이번 방문에는 이 물건을 팔지 않습니다.",
    stock: "품절되었습니다.",
    insufficient: "자유 Tide가 부족합니다(환영 Tide는 토지 전용입니다).",
    action: "문제가 발생했습니다.",
    network: "대상단에 연결할 수 없습니다. 다시 시도하세요.",
  } satisfies Record<CaravanError, string>,
};
