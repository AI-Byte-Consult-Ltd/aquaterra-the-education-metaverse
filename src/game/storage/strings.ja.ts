import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ja: StorageStrings = {
  n,
  tab: "保管庫",
  intro: (free, fee, wh) => `倉庫には${n(free)}個まで無料で保管できます。それを超えると、超過1,000個ごとに1日${fee} TIDEの保管料がかかります。保管庫1棟につき${n(wh)}個分増えます。不要なものは売る、送る、建設に使うなどしましょう。`,
  used: (u, s) => `${n(u)} / ${n(s)}個`,
  rent: (r) => (r > 0 ? `現在の保管料: 1日${n(r)} TIDE` : "保管料なし: すべて収まっています"),
  over: (u) => `容量を${n(u)}個超過`,
  warehouses: (k, max) => `保管庫: ${k} / ${max}`,
  build: (p) => `保管庫を建てる · ${n(p)} TIDE`,
  paid: (t, g) => `これまでの保管料: ${n(t)} TIDE${g > 0 ? ` + ${g.toFixed(1)} TIDE相当の品物` : ""}`,
  shortNote: "自由に使えるTIDEで保管料をまかなえない場合、不足分はいちばん多く持っている品物で支払われ、国の倉庫に入ります。",
  goods: "倉庫の中身",
  empty: "倉庫は空です。",
  signIn: "倉庫を見るにはサインインしてください",
  built: "保管庫が完成し、容量が増えました。",
  errors: {
    session: "もう一度サインインしてください。",
    limit: "保管庫の上限に達しています。",
    insufficient: "自由に使えるTIDEが足りません。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<StorageError, string>,
};
