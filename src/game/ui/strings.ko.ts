import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const ko: UiStrings = {
  network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  signIn: "로그인",
  loading: "불러오는 중…",
  profile: "프로필",
  myPlots: {
    title: "내 부지",
    summary: (plots, districts, built, farms, works, piers) => `구역 ${districts}곳에 부지 ${n(plots)}개 · 건설 ${built} · 농장 ${farms} · 회사 ${works} · 부두 ${piers}`,
    allOnMap: "지도에서 모두 보기",
    search: "주소 또는 구역",
    allDistricts: "모든 구역",
    filters: { all: "전체", empty: "빈 땅", built: "건설됨", farm: "농장", works: "회사", pier: "부두" } as Record<string, string>,
    noLand: ["아직 토지가 없습니다. ", "세계 지도", "를 열어 부지를 사세요."] as [string, string, string],
    floors: (f) => `${f}층`,
    foundation: "기초",
    cottage: "단독 주택",
    access: { private: "비공개", public: "공개" } as Record<string, string>,
    onMap: "지도에서 보기",
    openPlot: "부지 열기",
    noMatch: "맞는 부지가 없습니다.",
  },
  invite: {
    title: "이웃 데려오기",
    viaPlay: (handle, gift, reward) => `친구에게 AquaTerra를 알려 주세요. 친구가 가입하고 @${handle}을(를) 적으면 바로 ${n(gift)} Tide를 받습니다. 친구가 첫 구매를 하면 나에게 ${n(reward)} Tide가 들어옵니다.`,
    viaLink: (gift, reward) => `내 링크로 가입한 친구는 바로 ${n(gift)} Tide를 받습니다. 친구가 첫 구매를 하면 나에게 ${n(reward)} Tide가 들어옵니다.`,
    copy: "초대 복사",
    copied: "복사됨",
    share: "공유",
    shareText: (handle, gift) => `살아 있는 시뮬레이션 세계 AquaTerra World에서 함께해요. 앱을 받아 가입하고 지갑 → 이웃 데려오기에 @${handle}을(를) 적으면 ${n(gift)} Tide를 추가로 받습니다.`,
    shareLink: (gift) => `살아 있는 시뮬레이션 세계 AquaTerra World에서 함께해요. 내 링크로 가입하면 ${n(gift)} Tide를 추가로 받습니다:`,
    placeholder: "초대한 친구의 @이름",
    getGift: "선물 받기",
    gift: (v) => `환영 선물: +${n(v)} Tide`,
    invitedBy: (who) => `초대한 사람: ${who}`,
    stats: (joined, settled, earned) => `내 초대로 가입: ${n(joined)} · 정착: ${n(settled)} · 받은 금액: ${n(earned)} Tide`,
    youWereInvited: (who) => ` · 초대한 사람: ${who}`,
    errors: {
      not_found: "이 이름의 주민이 없습니다.",
      self: "내 이름입니다.",
      already: "초대한 친구를 이미 적었습니다.",
      too_late: "친구는 세계에 온 첫 며칠 동안만 적을 수 있습니다.",
      full: "이 친구는 이미 초대 한도에 도달했습니다.",
      disabled: "초대가 지금은 중단되어 있습니다.",
    } as Record<string, string>,
  },
  webPush: {
    title: "소식 받아 보기",
    body: "Tide 보너스가 시작되거나, 별의 대상단이 도착하거나, 폭풍이 해안에 닥치면 알림을 받으세요.",
    turnOn: "켜기",
    notNow: "나중에",
    close: "닫기",
    on: "알림이 켜져 있습니다. Tide 보너스, 별의 대상단, 폭풍을 알려 드립니다.",
  },
  plot: {
    workers: "일꾼",
    lives: (people) => `${people}명이 여기에 살며 소유자의 회사와 농장에서 일합니다.`,
    company: "회사",
    buildPier: "부두 짓기",
    materials: "자재",
    storeCovers: (v) => `그중 ${n(v)} TIDE어치는 내 창고로 채웁니다.`,
    depot: "부족한 것은 건축 자재점에서 오며 가격에 포함되어 있습니다.",
    industry: "산업",
    workforce: "노동력과 도시 주문",
    jobs: (workers, jobs, pct) => `일자리 ${jobs}개 중 ${workers}개 채움 · 생산 ${pct}%`,
    moreHomes: ". 집이 늘면 일꾼도 늘어납니다.",
    demolish: (pct) => `철거하면 자재의 ${pct}%와 공구 1~12개가 창고로 돌아옵니다.`,
  },
  firstResident: {
    label: "첫 주민",
    about: "AquaTerra에 가장 먼저 정착한 사람 중 한 명입니다. 첫 Tide 구매 때 부지에 놓을 NICS 비콘을 선물로 받습니다.",
    buyNote: "첫 주민 선물: 첫 Tide 구매 때 부지에 놓을 NICS 비콘도 함께 받습니다(주민당 한 번).",
  },
  promoTitle: (pct) => `Tide 보너스: +${pct}%`,
  promoToast: (pct, from, to) => `모든 Tide 팩에 ${pct}%를 더 드립니다(${from} → ${to}). 기간 한정.`,
  promoGet: "Tide 얻기",
  promo: (pct, ends) => `모든 Tide 팩에 ${pct}%가 더해져 구매와 함께 지갑에 들어옵니다. 종료까지 ${ends}.`,
  planet: { loading: "행성을 불러오는 중…", none: "이 번호의 행성이 없습니다." },
  notFound: { text: "페이지를 찾을 수 없습니다", home: "홈으로 돌아가기" },
  state: { ideas: "NICS에게 보내는 아이디어", rich: "부자 주민 순위", ideasTitle: "주민들의 아이디어.", ideasBody: "NICS AI가 세계를 위한 주민들의 아이디어를 모아 평의회에 전합니다. 평의회가 투표에 부치고 주민이 결정합니다." },
};
