import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ar: EstateStrings = {
  n,
  title: "العقارات والمستويات",
  short: "العقارات",
  intro: (pct: number, max: number) =>
    `ارفع مبانيك مستوى بعد مستوى. كل مستوى يضيف +${pct}% إلى الدخل اليومي للكوخ أو ناطحة السحاب، حتى المستوى ${max}. والأحياء النامية تدفع أيضًا: المباني في البلدة أو المدينة أو الحاضرة تربح أكثر. املأ حيّك بالمنازل والشركات فيربح الجميع هناك.`,
  levelName: ["عادي", "مجدَّد", "مريح", "ممتاز", "فاخر", "أيقوني"],
  districtName: ["تخوم", "مستوطنة", "بلدة", "مدينة", "حاضرة"],
  kind: { cottage: "كوخ", tower: "ناطحة سحاب" } as Record<string, string>,
  floors: (f: number) => `${f} طابقًا`,
  perDay: (v: number) => `${v.toFixed(1)} TIDE في اليوم`,
  base: (v: number) => `الأساس ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE بانتظارك`,
  up: (p: number) => `رفع المستوى · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} من مواد البناء${have > 0 ? ` (لديك ${n(have)})` : ""}${depot && need > have ? `، والباقي من المستودع بسعر ${depot.toFixed(2)} للوحدة` : ""}`,
  max: "أعلى مستوى",
  notReady: "ما زال قيد البناء",
  none: "ليست لديك مبانٍ مكتملة بعد. ابنِ كوخًا أو ناطحة سحاب على قطعتك أولًا.",
  districts: "الأحياء التي تمنح مكافأة",
  noDistricts: "لا يوجد حي أصبح بلدة بعد. المنازل والشركات تجعل الحي ينمو.",
  bonusTable: (t: number, c: number, m: number) => `بلدة +${t}% · مدينة +${c}% · حاضرة +${m}%`,
  score: (s: number) => `النقاط ${n(s)}`,
  signIn: "سجّل الدخول لترى عقاراتك",
  toast: { up: (l: string) => `الآن ${l}!` },
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_owner: "هذه ليست قطعتك.",
    no_building: "لا يوجد مبنى هناك.",
    building: "انتظر حتى يكتمل.",
    max_level: "إنه في أعلى مستوى بالفعل.",
    insufficient: "لا توجد TIDE حرة كافية.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<EstateError, string>,
};
