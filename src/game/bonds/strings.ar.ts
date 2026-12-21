import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} ي ${h} س` : h ? `${h} س ${m} د` : `${m} د`;
};

export const ar: BondStrings = {
  n,
  span,
  title: "المكاتب والسندات",
  short: "المكاتب والسندات",
  intro:
    "ادعم الأحياء التي تؤمن بها. أقرض TIDE لحي عبر سند واستردّها مع قسيمة، أو افتح مكتبًا هناك واربح كل يوم من حياة الحي. كلما غطّت مكاتبك أحياءً أكثر، كانت شبكتك أقوى.",
  tabs: { bonds: "سندات الأحياء", offices: "المكاتب" } as Record<string, string>,
  total: (v: number) => `${n(v)} TIDE تدعم الأحياء`,
  bondsIntro: (unit: number, max: number) =>
    `السندات بمضاعفات ${n(unit)} TIDE، حتى ${n(max)} TIDE في المرة الواحدة. يذهب المال إلى الاحتياطي ويبني الحي؛ وعند الاستحقاق تستردّه مع القسيمة. لا استرداد مبكر.`,
  district: "الحي",
  amount: "المبلغ، TIDE",
  term: "المدة",
  termOpt: (d: number, r: number) => `${d} يومًا · ${r}%`,
  coupon: (v: number) => `القسيمة ${n(v)} TIDE`,
  buy: "اشترِ سندًا",
  mine: "سنداتك",
  outstanding: (v: number, max: number) => `${n(v)} / ${n(max)} TIDE في السندات`,
  matures: (s: string) => `يستحق بعد ${s}`,
  matured: "مستحق",
  repaid: "مسدَّد",
  redeem: "استرد المستحق",
  coupons: (v: number) => `القسائم المكتسبة: ${n(v)} TIDE`,
  backed: "الأحياء الأكثر دعمًا",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `المكتب يكلف ${n(price)} TIDE، مكتب واحد لكل حي، و${seats} مقاعد لكل حي. يربح ${n(base)} TIDE في اليوم إضافة إلى حصة ${pct}% يوميًا من سندات ذلك الحي (حتى ${n(max)} في اليوم). كل حي إضافي في شبكتك يضيف +${net}% إلى كل مكاتبك (حتى +${netMax}%). الدخل ينتظرك حتى ${cap} أيام.`,
  myOffices: "مكاتبك",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/يوم`,
  pending: (v: number) => `${n(v)} جاهزة`,
  earned: (v: number) => `ربحت المكاتب: ${n(v)} TIDE`,
  collect: "اجمع",
  seats: (k: number, max: number) => `${k}/${max} مقاعد`,
  open: (p: number) => `افتح مكتبًا · ${n(p)}`,
  yours: "مكتبك",
  full: "ممتلئ",
  signIn: "سجّل الدخول لتستثمر",
  toast: {
    bought: "اشتُري السند. الحي يشكرك.",
    redeemed: (k: number, v: number) => `${k === 1 ? "سُدّد سند واحد" : `سُدّدت ${k} سندات`}: ${n(v)} TIDE`,
    opened: "المكتب مفتوح. أهلًا بك في الحي!",
    collected: (v: number) => `جُمع ${n(v)} TIDE`,
  },
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "غير موجود.",
    term: "اختر 7 أو 14 أو 28 يومًا.",
    units: "استخدم مضاعفات 100 TIDE.",
    limit: "هذا أكثر مما يُسمح لك بامتلاكه من السندات.",
    insufficient: "لا توجد TIDE حرة كافية.",
    not_ready: "لا شيء جاهز بعد.",
    owned: "لديك مكتب هناك بالفعل.",
    full: "كل المقاعد في ذلك الحي مأخوذة.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<BondError, string>,
};
