import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}시간 ${m}분` : m ? `${m}분 ${s % 60}초` : `${s % 60}초`;
};

export const ko: HuntStrings = {
  n,
  dur,
  title: "NICS 보물찾기",
  short: "보물찾기",
  intro:
    "NICS가 도시의 한 부지에 보물을 숨겼습니다. 티켓을 사고 구역으로 가서 파 보세요. 팔 때마다 얼마나 가까운지와 방향을 알려 줍니다. 가장 먼저 찾아낸 사람이 상금 풀 전액과 바다 박물관에 둘 희귀한 NICS 유물을 차지합니다.",
  signIn: "보물찾기에 참여하려면 로그인하세요",
  hiddenIn: "보물이 숨겨진 곳",
  prize: "상금",
  pool: (pool, base) => `티켓 ${n(pool)} + 리저브 ${n(base)}`,
  endsIn: (s) => `종료까지 ${s}`,
  nextIn: (s) => `다음 보물찾기까지 ${s}`,
  hunters: (h, d) => `참가자 ${h}명 · 발굴 ${d}회`,
  ticket: (price, digs) => `티켓 사기 · ${n(price)} TIDE · ${digs}번 파기`,
  tickets: (have, max) => `티켓 ${have}/${max}`,
  digsLeft: (d) => `${d}번 더 팔 수 있음`,
  free: (v) => `자유 TIDE ${n(v)}`,
  youAreIn: (d) => `현재 위치: ${d}`,
  away: (d) => `파려면 ${d}(으)로 이동하세요`,
  goThere: "지도에서 그곳으로 가기",
  tapPlot: "지도에서 부지를 탭해 팔 곳을 고르세요.",
  dig: "여기 파기",
  plotNo: (id) => `부지 #${id}`,
  heat: { found: "보물이다!", hot: "아주 가까움", warm: "가까움", cool: "멂", cold: "아주 멂" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "북쪽", ne: "북동쪽", e: "동쪽", se: "남동쪽", s: "남쪽", sw: "남서쪽", w: "서쪽", nw: "북서쪽", "": "" } as Record<string, string>,
  digToast: (heat, dir) => (dir ? `${heat}: ${dir}으로 가세요` : heat),
  foundToast: (prize) => `NICS의 보물을 찾았습니다! +${n(prize)} TIDE`,
  relic: (name) => `그리고 NICS 유물: ${name}`,
  ticketToast: "티켓을 샀습니다. 행운을 빕니다!",
  wonBy: (name) => `찾은 사람: ${name}`,
  notFound: "이번에는 아무도 찾지 못했습니다. 상금 풀은 다음으로 넘어갑니다.",
  legend: "내가 판 곳",
  others: "다른 사람이 판 곳",
  winnersTitle: "보물을 찾은 사람들",
  noWinners: "아직 찾은 보물이 없습니다. 첫 번째가 되어 보세요.",
  yourWins: (w) => `찾은 보물 ${w}개`,
  rulesTitle: "이용 방법",
  rules: (r) => [`티켓은 ${n(r.ticket)} TIDE이며 ${r.digs}번 팔 수 있습니다. 한 번에 최대 ${r.maxTickets}장. 티켓 값은 상금 풀로 갑니다.`, "지금 있는 구역에서만 팔 수 있습니다. 먼저 그곳으로 이동하세요.", "힌트는 '아주 가까움'부터 '아주 멂'까지 4단계입니다. 화살표는 보물 방향을 가리킵니다. 위쪽이 북쪽입니다.", `찾은 사람은 상금 풀에 리저브의 ${n(r.base)} TIDE와 희귀한 NICS 유물까지 받습니다. 보물찾기는 ${r.hours}시간 이어지며, 아무도 찾지 못하면 풀은 다음으로 넘어갑니다.`],
  relics: { prism: "NICS 프리즘", seed: "NICS 씨앗" } as Record<string, string>,
  errors: {
    session: "다시 로그인하세요.",
    closed: "이번 보물찾기는 끝났습니다. 다음이 곧 시작됩니다.",
    limit: "이번 보물찾기의 티켓 한도에 도달했습니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    not_found: "보물찾기 구역의 땅 부지를 고르세요.",
    away: "먼저 보물찾기 구역으로 이동하세요.",
    no_digs: "더 팔 수 없습니다. 티켓을 사세요.",
    dug: "이미 판 곳입니다.",
    busy: "잠시 후 다시 시도하세요.",
    treasury_empty: "지금 리저브가 비어 있습니다.",
    action: "문제가 발생했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } satisfies Record<HuntError, string>,
};
