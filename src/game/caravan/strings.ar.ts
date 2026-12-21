import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} س ${m} د` : `${m} د`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("ar-u-nu-latn", { hour: "2-digit", minute: "2-digit" });

export const ar: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "القافلة النجمية",
  short: "القافلة",
  merchant: "زاهر النجم",
  epithet: "تاجر النجوم الكهرمانية",
  intro:
    "من عالم ما وراء النجوم، يأتي التاجر زاهر النجم بقافلته عبر بوابة النجوم بضع مرات في اليوم. يشتري المحاصيل، وصيد المزارع البحرية، والموارد، والمواد، وسلع المدار، ويدفع جيدًا لما يحتاجه عالمه. ومن مخازنه يبيع شحنات نادرة قد لا تجدها في سوق المدينة. لا يبقى إلا وقتًا قصيرًا.",
  here: (leaves: number) => `زاهر في مدينة النور الأول · يغادر بعد ${span(leaves)}`,
  away: (next: number, at: number) => `القافلة وراء النجوم · الوصول التالي بعد ${span(next)} (${clock(at)})`,
  banner: (leaves: number) => `القافلة النجمية في المدينة · بقي ${span(leaves)}`,
  bannerSoon: (next: number) => `القافلة النجمية تصل بعد ${span(next)}`,
  visit: "زُر القافلة",
  showOnMap: "أظهر على الخريطة",
  schedule: "مواعيد الوصول اليوم، بتوقيتك",
  stays: (m: number) => `يبقى ${m} دقيقة في كل مرة.`,
  greeting: [
    "السلام على محصولك يا صديقي. جمالي عبرت سبع سماوات من أجل بضائع مثل بضائعك.",
    "آه، تاجر من النور الأول! أرني مخزنك وسأريك ثمن النجوم.",
    "في عالمي قمحك ذهب وفولاذك نغم. تعال، لنتاجر.",
  ],
  farewell: "فوانيسي محزومة. إلى أن تدور النجوم من جديد.",
  buys: "يشتري",
  buysHint: "السلع التي يريدها عالمه أكثر تُباع بعلاوة. يدفع من احتياطي AquaTerra.",
  sells: "يبيع",
  sellsHint: "شحنات نادرة من مخازنه. حتى نفاد الكمية فقط.",
  wanted: "مطلوب",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% مقارنة بالاحتياطي` : `${pct}% مقارنة بالاحتياطي`),
  youHave: (u: number) => `لديك ${n(u)}`,
  wantsLeft: (u: number) => `يأخذ ${n(u)} أخرى`,
  stockLeft: (u: number) => `${n(u)} في مخازنه`,
  soldOut: "نفدت",
  full: "لديه ما يكفي",
  sell: "بِع",
  buy: "اشترِ",
  all: "الكل",
  purse: (got: number, cap: number) => `ما زال بإمكانه أن يدفع لك ${tide(Math.max(0, cap - got))} في هذه الزيارة (من ${tide(cap)}).`,
  purseCap: (u: number) => `بما تبقى في كيسه هذه الزيارة يأخذ ${n(u)} على الأكثر.`,
  taxNote: (pct: number) => `${pct}% من كل بيع له و${pct}% رسوم استيراد على كل شراء تذهب إلى خزينة الدولة.`,
  free: (v: number) => `Tide الحرة: ${tide(v)}`,
  signIn: "سجّل الدخول لتتاجر مع التاجر.",
  storehouse: "مخزنك",
  emptyStore: "مخزنك فارغ. احصد حقلًا أو شغّل شركة أولًا.",
  deals: "صفقاتك مع القافلة",
  noDeals: "لا صفقات بعد.",
  dealSell: (q: number, g: string, net: number) => `بِيع ${n(q)} ${g} · استلمت ${tide(net)}`,
  dealBuy: (q: number, g: string, cost: number) => `اشتُري ${n(q)} ${g} · دفعت ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `بِيع ${n(q)} ${g} مقابل ${tide(net)} (ضريبة ${tide(tax)} لخزينة الدولة)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `اشتُري ${n(q)} ${g} مقابل ${tide(cost)} + ${tide(tax)} رسوم استيراد`,
  traders: (k: number) => (k === 1 ? "مقيم واحد تاجر معه في هذه الزيارة" : `${n(k)} مقيمين تاجروا معه في هذه الزيارة`),
  farm: "المزارع والسوق",
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    away: "غادرت القافلة. عد في الوصول التالي.",
    good: "لا يتاجر بهذا.",
    units: "تحقق من عدد الوحدات.",
    nothing: "لا يوجد ما يكفي في مخزنك.",
    demand: "اشترى كل ما يريده من هذه السلعة في هذه الزيارة.",
    purse: "دفع لك كل ما يستطيع في هذه الزيارة.",
    too_little: "أقل من أن يساوي TIDE كاملة.",
    not_sold: "لا يبيع هذه السلعة في هذه الزيارة.",
    stock: "نفدت.",
    insufficient: "لا توجد Tide حرة كافية (Tide الترحيبية للأرض فقط).",
    action: "حدث خطأ ما.",
    network: "لا اتصال بالقافلة. حاول مرة أخرى.",
  },
};
