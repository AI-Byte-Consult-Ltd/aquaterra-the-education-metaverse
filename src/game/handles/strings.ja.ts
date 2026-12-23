import type { HandleError } from "./api";
import type { HandleStrings } from "./strings";

export const ja: HandleStrings = {
  label: "あなたの@ハンドル",
  hint: "重複不可。半角英字、数字、_が使えます(3~20文字)。住民はこれを使ってあなたにTideを送ります。",
  pickTitle: "@ハンドルを決めましょう",
  pickIntro: "名前は重複できますが、@ハンドルはできません。ほかの住民はこれであなたを見つけ、Tideを送ります。",
  suggested: "お名前から作成しました。このまま使うか、好きなものを入力してください。",
  autoNote: "お名前から作成しました。1回だけ無料で変更できます。",
  nextChange: (date) => `次に変更できるのは${date}です。`,
  checking: "確認中…",
  free: (h) => `@${h}は使えます`,
  save: "保存",
  saved: "保存しました",
  keep: "このまま続ける",
  changed: (h) => `ハンドルが@${h}になりました`,
  searchHint: "@ハンドルまたは名前を入力",
  noMatches: "住民が見つかりません",
  errors: {
    session: "セッションが終了しました。もう一度サインインしてください。",
    format: "半角英字、数字、_で3~20文字にしてください(先頭と末尾に_は使えません)。",
    reserved: "このハンドルは予約されています。",
    taken: "このハンドルは使われています。別のものをお試しください。",
    too_soon: "最近ハンドルを変更したばかりです。しばらくお待ちください。",
    network: "接続に問題があります。インターネットを確認して、もう一度お試しください。",
  } satisfies Record<HandleError, string>,
};
