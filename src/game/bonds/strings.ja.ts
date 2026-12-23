import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
};

export const ja: BondStrings = {
  n,
  span,
  title: "オフィスと債券",
  short: "オフィスと債券",
  intro:
    "応援したい地区を支えましょう。債券で地区にTIDEを貸すとクーポン付きで戻ってきます。オフィスを開けば、地区の活気から毎日収入が入ります。オフィスのある地区が増えるほどネットワークは強くなります。",
  tabs: { bonds: "地区債", offices: "オフィス" } as Record<string, string>,
  total: (v) => `地区への支援総額 ${n(v)} TIDE`,
  bondsIntro: (unit, max) => `債券は${n(unit)} TIDE単位で、一度に${n(max)} TIDEまで買えます。資金はリザーブに入り、地区づくりに使われます。満期になるとクーポン付きで戻ります。中途償還はできません。`,
  district: "地区",
  amount: "金額(TIDE)",
  term: "期間",
  termOpt: (d, r) => `${d}日 · ${r}%`,
  coupon: (v) => `クーポン ${n(v)} TIDE`,
  buy: "債券を買う",
  mine: "あなたの債券",
  outstanding: (v, max) => `債券 ${n(v)} / ${n(max)} TIDE`,
  matures: (s) => `満期まで${s}`,
  matured: "満期",
  repaid: "償還済み",
  redeem: "満期分を受け取る",
  coupons: (v) => `獲得クーポン: ${n(v)} TIDE`,
  backed: "支援の多い地区",
  officesIntro: (price, seats, base, pct, max, net, netMax, cap) => `オフィスは${n(price)} TIDE。1地区に1つ、各地区の枠は${seats}です。1日${n(base)} TIDEに加え、その地区の債券の${pct}%が毎日入ります(1日最大${n(max)})。ネットワークに地区が1つ増えるごとに全オフィスの収入が+${net}%(最大+${netMax}%)。収入は${cap}日分までたまります。`,
  myOffices: "あなたのオフィス",
  perDay: (v) => `${v.toFixed(2)} TIDE/日`,
  pending: (v) => `受取可能 ${n(v)}`,
  earned: (v) => `オフィスの収入: ${n(v)} TIDE`,
  collect: "受け取る",
  seats: (k, max) => `枠 ${k}/${max}`,
  open: (p) => `オフィスを開く · ${n(p)}`,
  yours: "あなたのオフィス",
  full: "満員",
  signIn: "投資するにはサインインしてください",
  toast: {
    bought: "債券を購入しました。地区から感謝をこめて。",
    redeemed: (k, v) => `債券${k}件が償還されました: ${n(v)} TIDE`,
    opened: "オフィスを開きました。この地区へようこそ！",
    collected: (v) => `${n(v)} TIDEを受け取りました`,
  },
  errors: {
    session: "もう一度サインインしてください。",
    not_found: "見つかりません。",
    term: "7日、14日、28日から選んでください。",
    units: "100 TIDE単位で入力してください。",
    limit: "債券の保有上限を超えています。",
    insufficient: "自由に使えるTIDEが足りません。",
    not_ready: "まだ受け取れるものはありません。",
    owned: "その地区にはすでにオフィスがあります。",
    full: "その地区の枠はすべて埋まっています。",
    treasury_empty: "現在リザーブは空です。",
    action: "うまくいきませんでした。",
    network: "都市に接続できません。もう一度お試しください。",
  } as Record<BondError, string>,
};
