import type { FoundersStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ja: FoundersStrings = {
  title: "創設市民",
  short: "創設市民",
  kicker: "100席限定 · 再発行なし",
  headline: "AquaTerra Worldの創設市民になろう",
  intro:
    "AquaTerra Worldは、小さな独立チームが作る、生きたシミュレーション世界です。その中で独自のAI、NICSが育っています。創設市民になれるのは100人だけ。あなたの番号は永久にあなたのもので、二度と販売されません。",
  gets: (tide) => ["#1から#100までの番号付きの席(入金の先着順)", "First Lightタワーのそばの記念碑に刻まれるあなたの名前", "プロフィールに永久に表示される創設市民バッジ", `建設を始めるための${n(tide)} TIDE(すぐに付与)`],
  honest: "記念碑とバッジは現在制作中で、まもなくゲームに登場します。席と番号は入金が届いた時点で確保されます。",
  left: (l, s) => `残り${l}席 / ${s}席`,
  soldOut: "100席すべて埋まりました。創設市民の皆さん、ありがとうございます。",
  mine: (k) => `あなたは創設市民#${k}です。ともにこの世界を築いてくださり、ありがとうございます。`,
  payCard: (p) => `カードで${p}を支払う`,
  payCrypto: (p, c) => `${p} ${c}を支払う`,
  signIn: "席を取るにはサインインしてください",
  waitingCrypto: "暗号資産の注文がウォレットで待機中です。正確な金額を送ると席が確定します。",
  toWallet: "ウォレットを開く",
  storeNote: "席はウェブサイトで販売しています。ブラウザで aquaterra.aibyteconsult.com/founders を開いてください。",
  seatsTitle: "記念碑",
  free: "非課税",
  failed: "都市に接続できません。もう一度お試しください。",
};
