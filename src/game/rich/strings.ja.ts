import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ja: RichStrings = {
  tide,
  title: "資産ランキング",
  intro:
    "AquaTerra Worldの全住民をTide建ての純資産順に並べています。都市の台帳から直接表示しており、推定値はありません。",
  formula: "純資産 = ウォレットのTIDE + 土地(購入価格) + 建物への投資額 + 購入した交通施設(駅、港、空港、道路) + 銀行預金 − 銀行の借入残高。",
  rank: "#",
  resident: "住民",
  worth: "純資産",
  tide_: "TIDE",
  land: "土地",
  buildings: "建物",
  bank: "銀行",
  unnamed: "名前のない住民",
  founder: "創設者",
  plots: (k) => `${n(k)}区画`,
  houses: (k) => `建設済み${n(k)}棟`,
  debt: (v) => `借入 ${tide(v)}`,
  transport: (v, n) => `交通 ${tide(v)} · ${n}路線`,
  deposit: (v) => `預金 ${tide(v)}`,
  total: (k) => `資産を持つ住民${n(k)}人`,
  updated: (at) => `更新: ${new Date(at).toLocaleString("ja", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "まだ誰も何も所有していません。最初の一人になりましょう。",
  error: "台帳が応答していません。1分後にもう一度お試しください。",
  retry: "もう一度試す",
  join: "住民になる",
  join2: "メールで登録し、1,000 TIDEを受け取って最初の区画を買いましょう。",
  world: "世界を開く",
  back: "世界に戻る",
};
