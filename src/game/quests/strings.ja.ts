import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ja: QuestsStrings = {
  tide,
  title: "NICS AIのクエスト",
  short: "クエスト",
  backToWorld: "世界に戻る",
  intro:
    "毎日UTCの午前0時に、都市の頭脳NICS AIがAquaTerraの出来事を振り返り、新しいクエストを作ります。訪れる人の少ない場所、遊ぶ人の少ないゲーム、市民を待つ決定など。報酬はNICS AI基金から支払われます。",
  signIn: "クエストを受けて報酬を受け取るにはサインインしてください。",
  quest: (q) => {
switch (q.id) {
case "visit":
return { title: `${q.districtName}を訪れる`, how: "車、列車、フェリー、飛行機で移動しましょう。すでにその地区にいる場合も達成になります。" };
case "play":
return { title: `${q.title}で遊ぶ`, how: `${q.districtName}、${q.address}にあるNICS AIの期間限定アトラクション。区画へ行って1回遊びましょう(勝敗は問いません)。` };
case "civic":
return { title: "意見を届ける", how: `コモンウェルスで提案が${n(q.open)}件待っています。今日、請願に署名するか投票しましょう。` };
case "ride":
return { title: `${{ train: "列車", ferry: "フェリー", plane: "飛行機" }[q.mode]}に乗る`, how: `今日${{ train: "列車", ferry: "フェリー", plane: "飛行機" }[q.mode]}で1回以上移動しましょう。` };
case "ask":
return { title: questionOf(q.topic), how: "挑戦は1回だけ。答えはコモンウェルスのページにあります。" };
}
},
  reward: (v) => (v > 0 ? `+${tide(v)}` : "今日は報酬なし"),
  claim: "受け取る",
  claimed: "受け取り済み",
  done: "完了",
  todo: "未達成",
  go: "行く",
  rightAnswer: "正解!",
  wrongAnswer: "残念。また明日挑戦しましょう。",
  paid: (v, tax) => `ウォレットに+${tide(v - tax)}(所得税${tide(tax)}は国庫へ)`,
  fundEmpty: "達成!今日のNICS AI基金は使い切ったため、これには報酬がありません。明日は新しいクエストと報酬があります。",
  fund: "NICS AI基金",
  fundNote: "国の給与のうちNICS AIの分が毎日加わります。クエストとミニゲームの報酬に使われます。",
  potLeft: "今日の残り",
  people: "今日報酬を得た市民",
  resets: (iso) => `次のクエストまで${hoursTo(iso)}`,
  tax: (p) => `報酬は所得とみなされ、所得税${p}%が国庫に入ります。`,
  why: "NICS AIがこれらを選んだ理由",
  journal: "NICS AIの日誌",
  journalLine: (pot, paid, people) => `用意した額${tide(pot)}、市民${n(people)}人に${tide(paid)}を支払い`,
  errors: {
    session: "もう一度サインインしてください。",
    quest: "このクエストは今日の一覧にありません。",
    not_ready: "まだ達成していません。",
    claimed: "すでに受け取り済みです。",
    answered: "今日はすでに回答済みです。",
    choice: "答えを1つ選んでください。",
    action: "問題が発生しました。",
    network: "接続に問題があります。インターネットを確認して、もう一度お試しください。",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "AquaTerraの市民は何人?",
    districts: "コモンウェルスの地区はいくつ?",
    council: "First Light評議会で在任中の議席はいくつ?",
    treasury: "国庫には何TIDEありますか?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}時間${m}分` : `${m}分`;
};
