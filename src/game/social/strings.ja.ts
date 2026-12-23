import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "たった今" : s < 3600 ? `${Math.floor(s / 60)}分` : s < 86400 ? `${Math.floor(s / 3600)}時間` : `${Math.floor(s / 86400)}日`;
};

export const ja: SocialStrings = {
  n,
  ago,
  title: "街の広場",
  short: "街の広場",
  intro:
    "ご近所さんと出会いましょう。都市のチャットや地区の部屋で話し、区画を訪ねてゲストブックに記帳し、気に入った場所に「いいね」を。",
  tabs: { chat: "チャット", visit: "訪問と記帳", mine: "自分のゲストブック" } as Record<string, string>,
  city: "都市全体",
  district: (d: string) => d,
  placeholder: "すてきなひとことを…",
  send: "送る",
  noMessages: "まだメッセージはありません。会話を始めましょう。",
  report: "報告",
  reported: "報告済み",
  remove: "削除",
  chatRules: (max) => `テキストのみ、${max}文字まで、リンク不可。報告が3件になるとメッセージは非表示になります。`,
  visitIntro: (tide, per) => `地区の区画を訪ねてゲストブックに記帳しましょう。1回ごとに所有者がリザーブから${n(tide)} TIDEを受け取ります。1日${per}回まで。`,
  signsToday: (k, max) => `今日の記帳 ${k}/${max}`,
  notePh: "メッセージを残す",
  sign: "記帳する",
  signed: "今日は記帳済み",
  likes: (k: number) => `${n(k)}`,
  visits: (k) => `訪問${n(k)}回`,
  owner: (o) => `所有者: ${o}`,
  popular: "いいねの多い区画",
  noPopular: "まだ「いいね」はありません。",
  nothingToVisit: "ここにはまだ訪ねられるご近所の区画がありません。",
  mineIntro: (v, l) => `あなたの区画: 訪問者${n(v)}人 · いいね${n(l)}件`,
  noGuests: "まだ誰もゲストブックに記帳していません。",
  myPlots: "あなたの区画",
  signIn: "参加するにはサインインしてください",
  toast: { signed: "記帳しました。所有者に届きます。", liked: "いいね済み", unliked: "いいねを取り消しました", reported: "報告しました。ありがとうございます。" },
  errors: {
    session: "もう一度サインインしてください。",
    not_found: "見つかりません。",
    own: "それは自分の区画です。",
    limit: "今日はこれ以上記帳できません。",
    link: "リンクは使えません。",
    empty: "先に何か書いてください。",
    slow: "もう少しゆっくりお願いします。",
    signed: "今日はすでに記帳済みです。",
    treasury_empty: "現在リザーブは空です。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<SocialError, string>,
};
