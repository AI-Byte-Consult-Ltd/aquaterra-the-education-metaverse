import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const ja: OrbitStrings = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "世界に戻る",
  intro:
    "AquaTerraの上空には太陽系が巡っています。惑星、衛星、小惑星には10,000の採掘権「Milky Way Marvels」があります。ヘリテージ港から自分の採掘権を持ち帰り、毎日資源を採掘しましょう。採掘した資源はAquaTerraリザーブがTideで買い取ります。",
  stats: (total, owned, miners) => `採掘権${n(total)}件 · 持ち帰り済み${n(owned)}件 · 採掘者${n(miners)}人`,
  notLoaded: "NFTの記録から星図を作成しています。数分後にまたお越しください。",
  tapHint: "惑星をタップすると衛星と採掘権が見られます。",
  sun: "太陽",
  belt: "小惑星帯",
  outer: "太陽系外縁",
  bodies: (k) => `天体${n(k)}個`,
  claims: (k) => `採掘権${n(k)}件`,
  home: (k) => `持ち帰り${n(k)}件`,
  rarity: (r) => RARITY[r] ?? "",
  free: "まだチェーン上",
  yours: "あなたのもの",
  resources: "資源",
  perUnit: (p) => `1個${p} TIDE`,
  bring: "採掘権を持ち帰る",
  bringNote: "Milky Way MarvelsのNFTをお持ちですか？ヘリテージ港でウォレットを連携して交換すると、ここで同じ採掘権になります。",
  mine: "自分の採掘権",
  mineAll: "すべて採掘する",
  minedToday: "今日は採掘済み",
  perDay: (u, res) => `1日に${res} ${n(u)}個`,
  noClaims: "まだ採掘権がありません。",
  hold: "自分の貨物室",
  holdEmpty: "貨物室は空です。採掘して満たしましょう。",
  sell: "売る",
  worth: (v) => `${tide(v)}相当`,
  mined: (k) => `採掘権${n(k)}件を採掘しました。資源は貨物室にあります。`,
  sold: (units, res, t, tax) => `${res} ${n(units)}個を${tide(t)}で売りました。所得税${tax}%は国庫に入ります。`,
  resets: (iso) => `次の採掘まで${hoursTo(iso)}`,
  history: "最近の活動",
  logMine: (u, res) => `採掘: ${res} ${n(u)}個`,
  logSell: (u, res, t) => `売却: ${res} ${n(u)}個、${tide(t)}`,
  signIn: "採掘権を見て採掘するにはサインインしてください。",
  soon: "次の予定: Skyportからの探検。",
  close: "閉じる",
  errors: {
    session: "もう一度サインインしてください。",
    not_found: "この天体は星図にありません。",
    mined_today: "今日はすべての採掘権を採掘済みです。また明日どうぞ。",
    no_claims: "まだ採掘権がありません。ヘリテージ港から持ち帰りましょう。",
    nothing: "貨物室にこの資源はありません。",
    units: "そんなに多く持っていません。",
    too_little: "少なすぎて売れません。1 TIDEに届きません。",
    action: "問題が発生しました。",
    network: "接続に問題があります。インターネットを確認して、もう一度お試しください。",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}時間${m}分` : `${m}分`;
};
