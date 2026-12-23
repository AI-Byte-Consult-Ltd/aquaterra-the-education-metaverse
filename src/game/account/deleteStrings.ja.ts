import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const ja: DeleteStrings = {
  back: "AquaTerra World",
  title: "AquaTerra Worldのアカウントを削除",
  intro: "AquaTerra World(AI Byte Consult Ltd)。アカウントはこのページで、アプリからでもブラウザからでも削除できます。削除はすぐに行われ、元に戻せません。",
  deletedTitle: "すぐに削除されるもの",
  deleted: ["メールアドレス、サインインコード、セッション。", "市民名、@ハンドル、アバター。", "連携した暗号資産ウォレットのアドレス。", "NICS AIとの会話と同意、投稿したアイデアとアイデアへの応援。", "お知らせ、オンライン状態、地図上の位置。"],
  keptTitle: "残るもの",
  kept: ["あなたが築いたもの(土地、建物、農場、道路、Tide)は世界に残ります。誰もサインインできず、あなたとの関連もない匿名の「元住民」の記録に移されます。", "支払いとTideの台帳記録(金額、日時、支払い番号)は、会計法の要件と不正防止のため、メールアドレスを除いて保管されます。Revolut、Microsoft、Googleは各社のポリシーに従って支払い記録を保管します。"],
  again: "後で同じメールアドレスでサインインすると、新しい空のアカウントから始まります。削除したアカウントのTideと土地は復元できません。",
  errSession: "セッションが終了しました。もう一度サインインしてください。",
  errFounder: `創設者のアカウントはここでは削除できません。${MAIL} までご連絡ください。`,
  errOther: `問題が発生しました。もう一度お試しいただくか、${MAIL} までご連絡ください。`,
  done: "アカウントを削除しました。",
  home: "AquaTerra Worldに戻る",
  signInFirst: "ご本人確認のため、まずアカウントのメールアドレスでサインインしてください。ワンタイムコードをお送りします。",
  signIn: "サインインして削除する",
  noAccess: `そのメールアドレスがもう使えない場合は、${MAIL} までご連絡ください。お手伝いします。`,
  signedAs: "サインイン中:",
  typeTo: ["確認のため", "と入力してください。"] as [string, string],
  button: "アカウントを削除",
  more: ["詳しくは", "プライバシーポリシー", "をご覧ください。"] as [string, string, string],
};
