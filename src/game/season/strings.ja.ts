import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
};

export const ja: SeasonStrings = {
  n,
  days,
  title: "シーズン",
  short: "シーズンパス",
  seasonName: (k) => `${({ tides: "潮", embers: "残り火", bloom: "花", stars: "星", harvest: "収穫", storms: "嵐", lanterns: "灯籠", frost: "霜" } as Record<string, string>)[k] ?? k}のシーズン`,
  seasonNo: (s) => `シーズン${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "シーズンごとに都市がミッションを用意します。農業、漁、岸辺の散歩、宝探し、旅、建設。実際に行ったことはすべて数えられます。XPをためて20レベルまで上がり、報酬を受け取りましょう。ゴールドパスなら各レベルの報酬が増え、NICSの遺物も手に入ります。",
  signIn: "シーズンに参加するにはサインインしてください",
  endsIn: (s) => `終了まで${s}`,
  level: (l, max) => `レベル ${l} / ${max}`,
  xp: (x) => `${n(x)} XP`,
  toNext: (x) => `次のレベルまで${n(x)} XP`,
  maxed: "最高レベルに到達",
  checkin: (xp) => `今日のチェックイン · +${xp} XP`,
  checkedIn: "今日はチェックイン済み",
  checkins: (c) => `今シーズンのチェックイン${c}回`,
  claimAll: (k) => `報酬${k}件を受け取る`,
  nothingToClaim: "受け取れる報酬はありません",
  gold: "ゴールドパス",
  goldOwned: "ゴールドパス有効",
  buyGold: (p) => `ゴールドパスを手に入れる · ${n(p)} TIDE`,
  goldNote: "すべてのレベルでTIDEが増え、レベル10と20ではNICSの遺物がもらえます。最高レベルまで上がれば元が取れます。",
  trackFree: "無料",
  trackGold: "金",
  rewardFind: { rare: "レアな発見物", relic: "NICSの遺物" } as Record<string, string>,
  missionsTitle: "シーズンミッション",
  missions: {
    harvest: "畑を収穫する",
    haul: "海から漁獲を持ち帰る",
    comb: "岸辺を歩く",
    dig: "宝探しで掘る",
    travel: "世界を旅する",
    plot: "区画を買う",
    reserve: "リザーブに作物を売る",
    set: "博物館のセットを完成させる",
    treasure: "NICSの宝を見つける",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "完了",
  go: "行く",
  leadersTitle: "シーズン上位",
  noLeaders: "チェックインするとシーズン順位に参加できます。",
  checkinToast: (xp) => `チェックイン完了: +${xp} XP`,
  passToast: "ゴールドパスが有効になりました。シーズンを楽しみましょう！",
  claimToast: (k, tide) => `報酬${k}件を受け取りました: +${n(tide)} TIDE`,
  findToast: (k) => `さらに博物館の箱に発見物${k}個`,
  errors: {
    session: "もう一度サインインしてください。",
    done: "今日はすでにチェックイン済みです。",
    owned: "今シーズンのゴールドパスはすでに持っています。",
    insufficient: "自由に使えるTIDEが足りません。",
    nothing: "まだ受け取れる報酬はありません。",
    busy: "少し待ってから、もう一度お試しください。",
    treasury_empty: "現在リザーブは空です。",
    action: "問題が発生しました。",
    network: "都市に接続できません。もう一度お試しください。",
  } satisfies Record<SeasonError, string>,
};
