import type { NewsStrings } from "./strings";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`;
};

export const ko: NewsStrings = {
  span,
  title: "마켓 뉴스",
  short: "마켓 뉴스",
  intro:
    "세계가 살아 있듯 가격도 살아 움직입니다. 가뭄, 폭풍, 광맥 발견, 건설 붐이 관련 물품의 리저브 가격을 1~3일 동안 움직입니다. 리저브 판매, 무역로, 화물 계약, 건축 자재점까지 모두 따라갑니다. 오를 때 팔고 내릴 때는 기다리세요.",
  now: "지금 일어나는 일",
  quiet: "마켓이 조용한 날입니다. 날이 바뀌면 새 이벤트가 시작될 수 있습니다.",
  past: "최근",
  ends: (s) => `종료까지 ${s}`,
  nextDay: (s) => `다음 뉴스까지 ${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "현재 가격",
  failed: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  kind: {
    drought: { emoji: "🌵", title: "가뭄", text: "남부 전역의 밭이 말라 과일, 채소, 곡물이 부족합니다." },
    bumper: { emoji: "🌾", title: "대풍년", text: "헛간이 넘칩니다. 과일, 채소, 곡물이 쌉니다." },
    stormsea: { emoji: "🌊", title: "폭풍으로 배가 항구에 묶이다", text: "바다가 거칠어 생선, 홍합, 새우가 귀합니다." },
    calmsea: { emoji: "🐟", title: "잔잔한 바다, 가득 찬 그물", text: "잔잔한 날이 이어져 풍어입니다. 해산물이 쌉니다." },
    boom: { emoji: "🏗️", title: "건설 붐", text: "어디에나 크레인이 있습니다. 벽돌, 콘크리트, 강철, 유리, 건축 자재의 수요가 높습니다." },
    orestrike: { emoji: "⛏️", title: "광맥 발견", text: "언덕에서 풍부한 새 광맥이 나왔습니다. 철, 구리, 돌이 넉넉합니다." },
    goldrush: { emoji: "🪙", title: "골드러시", text: "오늘은 모두가 금을 원합니다." },
    oilglut: { emoji: "🛢️", title: "석유 과잉", text: "탱크가 가득 찼습니다. 석유가 쌉니다." },
    festival: { emoji: "🌷", title: "꽃 축제", text: "도시가 거리마다 장식합니다. 꽃이 비싸게 팔립니다." },
    frost: { emoji: "❄️", title: "농장에 내린 서리", text: "추운 밤이 차와 커피에 피해를 주었습니다." },
    techfair: { emoji: "🤖", title: "기술 박람회", text: "제작품이 도시의 화제입니다." },
    timber: { emoji: "🪵", title: "목재 과잉", text: "마켓에 목재, 점토, 모래가 너무 많습니다." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};
