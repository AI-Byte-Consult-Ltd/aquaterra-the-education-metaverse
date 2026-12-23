import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const ko: MarketStrings = {
  title: "도시 마켓",
  backToWorld: "세계로 돌아가기",
  intro:
    "AquaTerra의 모든 물품이 한곳에 있습니다. 수확물, 해산물, 자원, 건축 자재, 제작품. 가격은 주민이 정하고, 리저브 가격은 도시가 언제나 지불하는 최저가입니다.",
  stats: (goods, live, traded) => `물품 ${n(goods)}종 · 주문 있는 물품 ${n(live)}종 · 24시간 거래 ${n(traded)}개`,
  all: "전체",
  search: "물품 찾기",
  nothing: "일치하는 것이 없습니다.",
  reserve: "리저브",
  bid: "매수가",
  ask: "매도가",
  last: "최근가",
  noOffers: "아직 주문 없음",
  youHave: (u) => `보유 ${n(u)}`,
  spread: (pct) => `가격 차 ${pct.toFixed(0)}%`,
  pick: "물품을 고르면 호가창을 보고 거래할 수 있습니다.",
  book: "호가창",
  emptyBook: (price) => `아직 아무도 이 물품을 거래하지 않습니다. 첫 번째가 되어 보세요. 리저브 가격(${price} TIDE)에 가까운 주문이 서로에게 공정합니다.`,
  bestAsk: "최저 매도가에 사기",
  bestBid: "최고 매수가에 팔기",
  atReserve: "리저브 가격 사용",
  receive: (v, tax) => `세금 ${tax}%를 빼고 약 ${p2(v)} TIDE를 받습니다`,
  signIn: "거래하려면 로그인하세요",
  sellAll: (u) => `전부 ${n(u)}`,
  more: "다른 마켓",
  tide: "Tide 거래소",
  tideNote: "TIDE 사고팔기",
  realty: "부동산",
  realtyNote: "토지와 집",
  caravan: "별의 대상단",
  caravanNote: "희귀한 물품",
  farm: "농장",
  farmNote: "직접 기르기",
  heritage: "헤리티지 항구",
  heritageNote: "예전 NFT 교환",
};
