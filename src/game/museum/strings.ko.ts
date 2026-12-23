import type { MuseumStrings } from "./strings";

export const ko: MuseumStrings = {
  title: "디지털 아트 미술관",
  short: "미술관",
  sign: "AQUATERRA · 디지털 아트 미술관",
  intro:
    "First Light City 중심에 있는 빛의 전시관. AquaTerra 컬렉션의 NFT 작품 사이를 거닐며 벽에 걸린 내 작품을 찾아보세요.",
  enter: "미술관 입장",
  back: "도시로 돌아가기",
  loading: "전시실을 여는 중…",
  loadingArt: (k, n) => `작품을 거는 중 · ${k} / ${n}`,
  works: (n) => `전시 작품 ${n}점`,
  yours: (n) => (n ? `그중 ${n}점이 내 작품` : "헤리티지에서 지갑을 연결하면 내 NFT를 여기에 전시할 수 있습니다"),
  yourPiece: "내 컬렉션",
  help: {
    desktop: "WASD 또는 화살표로 걷기 · Shift로 달리기 · 드래그해서 둘러보기 · 휠로 확대 · 작품을 클릭해서 보기",
    touch: "왼쪽 스틱으로 걷기 · 드래그해서 둘러보기 · 작품을 탭해서 보기",
  },
  vr: "VR 시작",
  vrNone: "VR에는 헤드셋 브라우저가 필요합니다(Meta Quest 등)",
  quality: { high: "빛 효과 켜짐", low: "빛 효과 꺼짐" },
  view: "전시실에서 보기",
  close: "닫기",
  noWebgl: "이 기기에서는 3D 장면을 볼 수 없습니다. 최신 브라우저나 다른 기기를 써 보세요.",
  card: {
    collection: "컬렉션",
    chain: "체인",
    token: "토큰",
  },
  you: "나",
};
