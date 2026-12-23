import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ko: StorageStrings = {
  n,
  tab: "보관소",
  intro: (free, fee, wh) => `창고에는 ${n(free)}개까지 무료로 보관합니다. 그 이상은 초과 1,000개마다 하루 ${fee} TIDE의 보관료가 듭니다. 보관소 하나마다 ${n(wh)}개가 늘어납니다. 필요 없는 것은 팔거나, 보내거나, 건설에 쓰세요.`,
  used: (u, s) => `${n(u)} / ${n(s)}개`,
  rent: (r) => (r > 0 ? `현재 보관료: 하루 ${n(r)} TIDE` : "보관료 없음: 모두 들어갑니다"),
  over: (u) => `공간보다 ${n(u)}개 초과`,
  warehouses: (k, max) => `보관소: ${k} / ${max}`,
  build: (p) => `보관소 짓기 · ${n(p)} TIDE`,
  paid: (t, g) => `지금까지 낸 보관료: ${n(t)} TIDE${g > 0 ? ` + ${g.toFixed(1)} TIDE어치 물품` : ""}`,
  shortNote: "자유 TIDE로 보관료를 다 낼 수 없으면 가장 많이 가진 물품으로 나머지를 냅니다(국가 창고로 갑니다).",
  goods: "내 창고에 있는 것",
  empty: "창고가 비어 있습니다.",
  signIn: "창고를 보려면 로그인하세요",
  built: "보관소를 지었습니다. 공간이 늘었습니다.",
  errors: {
    session: "다시 로그인하세요.",
    limit: "보관소 한도에 도달했습니다.",
    insufficient: "자유 TIDE가 부족합니다.",
    action: "작업에 실패했습니다.",
    network: "도시에 연결할 수 없습니다. 다시 시도하세요.",
  } as Record<StorageError, string>,
};
