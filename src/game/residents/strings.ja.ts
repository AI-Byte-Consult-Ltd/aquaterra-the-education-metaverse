import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const ja: ResidentsStrings = {
  avatarTitle: "あなたのアバター",
  chooseAvatar: "アバターを選ぶ",
  avatarIntro: "ほかの住民が地図で見るあなたの姿です。プロフィールでいつでも変更できます。",
  styles: {
    drop: "しずく",
    explorer: "探検家",
    builder: "建設者",
    sailor: "船乗り",
    scholar: "学者",
    pilot: "パイロット",
    diver: "ダイバー",
    robot: "ロボット",
    astronaut: "宇宙飛行士",
    wisp: "光の精",
  } satisfies Record<AvatarStyle, string>,
  colour: "色",
  visible: "地図でほかの住民に自分を表示する",
  visibleHint: "オフにすると、ほかの人には地図上であなたが見えません。自分では見えます。",
  save: "アバターを保存",
  saving: "保存中…",
  saved: "保存しました",
  next: "次へ",
  skip: "今はスキップ",
  online: (n) => `オンラインの住民${n.toLocaleString("en")}人`,
  recent: (n) => `過去3日間の住民${n.toLocaleString("en")}人`,
  aloneNow: "今、ほかにオンラインの住民はいません",
  showResidents: "住民を表示",
  hideResidents: "住民を隠す",
  residentAway: "離席中",
  errors: {
    session: "セッションが終了しました。もう一度サインインしてください。",
    style: "アバターを1つ選んでください。",
    hue: "色を1つ選んでください。",
    action: "実行できません。",
    network: "接続に問題があります。インターネットを確認して、もう一度お試しください。",
  } satisfies Record<ResidentsError, string>,
};
