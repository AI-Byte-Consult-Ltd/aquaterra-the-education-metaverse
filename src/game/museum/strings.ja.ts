import type { MuseumStrings } from "./strings";

export const ja: MuseumStrings = {
  title: "デジタルアート美術館",
  short: "美術館",
  sign: "AQUATERRA · デジタルアート美術館",
  intro:
    "First Light Cityの中心にある光のホール。AquaTerraコレクションのNFT作品の間を歩き、壁に飾られた自分の作品を見つけましょう。",
  enter: "美術館に入る",
  back: "都市に戻る",
  loading: "ホールを準備中…",
  loadingArt: (k, n) => `作品を展示中 · ${k} / ${n}`,
  works: (n) => `展示作品 ${n}点`,
  yours: (n) => (n ? `うち${n}点はあなたの作品` : "ヘリテージでウォレットを連携すると、自分のNFTをここに展示できます"),
  yourPiece: "あなたのコレクションより",
  help: {
    desktop: "WASDか矢印キーで歩く · Shiftで走る · ドラッグで見回す · ホイールでズーム · 作品をクリックして見る",
    touch: "左スティックで歩く · ドラッグで見回す · 作品をタップして見る",
  },
  vr: "VRに入る",
  vrNone: "VRにはヘッドセットのブラウザが必要です(Meta Questなど)",
  quality: { high: "光彩オン", low: "光彩オフ" },
  view: "ホールで見る",
  close: "閉じる",
  noWebgl: "この端末では3Dを表示できません。新しいブラウザか別の端末をお試しください。",
  card: {
    collection: "コレクション",
    chain: "チェーン",
    token: "トークン",
  },
  you: "あなた",
};
