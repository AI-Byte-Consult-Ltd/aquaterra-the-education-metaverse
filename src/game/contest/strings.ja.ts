import type { ContestStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

export const ja: ContestStrings = {
  n,
  title: "シーズンカップ",
  short: "シーズンカップ",
  kicker: "参加無料 · 上位3名に賞品",
  headline: "潮のシーズンカップ",
  intro:
    "AquaTerra初のコンテストです。農業、釣り、宝探し、旅、土地の購入と建設でシーズンを楽しみましょう。シーズンミッションの達成と毎日のチェックインでXPがもらえます。シーズン終了時にXPの多い住民3名がTIDEと土地の区画を獲得します。",
  endsIn: (s) => `終了まで${s}`,
  ended: "シーズンは終了しました。受賞者は3日以内に発表します。",
  prize: (tide, plots) => `${n(tide)} TIDE + ${plots}区画`,
  place: (p) => `${p}位`,
  plotNote: (max) => `賞品の区画: 受賞者は${n(max)} TIDEまでの空いている陸の区画を自由に選べます。`,
  howTitle: "参加方法",
  how: ["サインインしてシーズンパスを開き、デイリーチェックインを1回すれば参加完了です。", "シーズンミッションを達成しましょう。収穫、釣り、海辺の散歩、発掘、旅、区画の購入、販売、博物館のコレクション、宝物。", "毎日チェックインしましょう。そのたびにXPが増えます。", "下のランキングをチェック。シーズンパスのページと同じリアルタイムの一覧です。"],
  rulesTitle: "ルール",
  rules: ["参加は無料です。参加や受賞に購入は必要ありません。", "スコアはシーズンXPのみ。ゴールドパスや購入したTIDEでXPは増えません。すべてのミッションは、新しい住民全員がもらえる1,000 TIDEで達成できます。", "同点の場合は、キャリアランクが高い方、次に早く参加した住民が上位です。", "アカウントは1人1つ。AquaTerraチームのアカウントもプレイしますが賞品は受け取らず、次の住民に渡ります。ボットや複数アカウントは失格です。", "賞品はシーズン終了後3日以内にAquaTerraリザーブから贈られます。ゲーム内のTIDEと区画であり、現金には換えられません。", "受賞者はAquaTerraのニュースチャンネルとThreadsで発表します。", "Google、Apple、Microsoftはこのコンテストのスポンサーではなく、一切関与していません。"],
  leadersTitle: "リアルタイムランキング",
  noLeaders: "まだ誰もチェックインしていません。一番乗りになりましょう。",
  xp: (x) => `${n(x)} XP`,
  you: (x) => `あなたのスコア: ${n(x)} XP`,
  toSeason: "シーズンパスを開く",
  toMap: "地図で土地を探す",
  toWallet: "TIDEを手に入れる",
  plotsTitle: "土地が大切な理由",
  plots:
    "区画はゲームの中心です。2区画買うとシーズンミッションが1つ達成でき、どの区画も毎日価格の1%の収入を生み、家や農場は毎週の地区ランキングで地区の順位を押し上げます。",
};
