import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}時間${m}分` : m ? `${m}分${s % 60}秒` : `${s % 60}秒`;
};

export const ja: HuntStrings = {
  n,
  dur,
  title: "NICSの宝探し",
  short: "宝探し",
  intro:
    "NICSが都市のどこかの区画に宝を隠しました。チケットを買い、その地区へ行って掘りましょう。掘るたびに宝までの近さと方向がわかります。最初に掘り当てた人が賞金プール全額と、海の博物館に飾れる希少なNICSの遺物を獲得します。",
  signIn: "宝探しに参加するにはサインインしてください",
  hiddenIn: "宝が隠されている地区",
  prize: "賞金",
  pool: (pool, base) => `チケットから${n(pool)} + リザーブから${n(base)}`,
  endsIn: (s) => `終了まで${s}`,
  nextIn: (s) => `次の宝探しまで${s}`,
  hunters: (h, d) => `参加者${h}人 · 発掘${d}回`,
  ticket: (price, digs) => `チケットを買う · ${n(price)} TIDE · ${digs}回掘れます`,
  tickets: (have, max) => `チケット ${have}/${max}`,
  digsLeft: (d) => `残り${d}回掘れます`,
  free: (v) => `使えるTIDE: ${n(v)}`,
  youAreIn: (d) => `現在地: ${d}`,
  away: (d) => `掘るには${d}へ移動してください`,
  goThere: "地図でそこへ行く",
  tapPlot: "地図で区画をタップして掘る場所を選びます。",
  dig: "ここを掘る",
  plotNo: (id) => `区画 #${id}`,
  heat: { found: "宝だ!", hot: "とても近い", warm: "近い", cool: "遠い", cold: "とても遠い" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "北", ne: "北東", e: "東", se: "南東", s: "南", sw: "南西", w: "西", nw: "北西", "": "" } as Record<string, string>,
  digToast: (heat, dir) => (dir ? `${heat}: ${dir}へ` : heat),
  foundToast: (prize) => `NICSの宝を見つけました!+${n(prize)} TIDE`,
  relic: (name) => `さらにNICSの遺物: ${name}`,
  ticketToast: "チケットを購入しました。幸運を!",
  wonBy: (name) => `発見者: ${name}`,
  notFound: "今回は誰も見つけられませんでした。プールは次回に持ち越されます。",
  legend: "あなたが掘った場所",
  others: "ほかの人が掘った場所",
  winnersTitle: "宝の発見者",
  noWinners: "まだ宝は見つかっていません。最初の発見者になりましょう。",
  yourWins: (w) => `見つけた宝: ${w}個`,
  rulesTitle: "しくみ",
  rules: (r) => [`チケットは${n(r.ticket)} TIDEで${r.digs}回掘れます。1回の宝探しにつき${r.maxTickets}枚まで。チケット代は賞金プールに入ります。`, "掘れるのは今いる地区だけです。先に移動しましょう。", "ヒントは「とても近い」から「とても遠い」まで4段階。矢印は宝の方向を示します。上が北です。", `発見者はプール全額とリザーブからの${n(r.base)} TIDE、希少なNICSの遺物を獲得します。宝探しは${r.hours}時間続き、誰も見つけなければプールは次回に持ち越されます。`],
  relics: { prism: "NICSプリズム", seed: "NICSの種" } as Record<string, string>,
  errors: {
    session: "もう一度サインインしてください。",
    closed: "この宝探しは終了しました。まもなく次が始まります。",
    limit: "この宝探しのチケットは上限まで持っています。",
    insufficient: "自由に使えるTIDEが足りません。",
    not_found: "宝探しの地区にある陸の区画を選んでください。",
    away: "先に宝探しの地区へ移動してください。",
    no_digs: "もう掘れません。チケットを購入してください。",
    dug: "そこはもう掘りました。",
    busy: "少し待ってから、もう一度お試しください。",
    treasury_empty: "現在リザーブは空です。",
    action: "問題が発生しました。",
    network: "都市に接続できません。もう一度お試しください。",
  } satisfies Record<HuntError, string>,
};
