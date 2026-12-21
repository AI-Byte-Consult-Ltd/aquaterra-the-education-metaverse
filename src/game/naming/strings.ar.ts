import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h} س ${m} د` : m ? `${m}m ${x}s` : `${x}s`;
};

export const ar: NamingStrings = {
  n,
  span,
  title: "مزاد الأسماء",
  short: "مزاد الأسماء",
  intro:
    "ضع اسمك على خريطة عالم AquaTerra. كل يوم تُعرض بعض الشوارع والجزر والموانئ في المزاد لمدة 24 ساعة. أعلى عرض يفوز بحق منح المكان اسمه الفخري، الذي يراه كل مقيم إلى الأبد. العناوين لا تتغير أبدًا: اسمك يقف بجانبها.",
  raised: (v: number) => `جُمع ${n(v)} TIDE لخزينة الدولة`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `كل قطعة في المزاد تستمر ${hours} ساعة. يجب أن يتجاوز العرض الجديد الأعلى بنسبة ${step}%. العرض في آخر ${snipe} دقيقة يضيف ${snipe} دقيقة. عندما يتجاوزك أحد، تعود إليك TIDE فورًا. يمكنك أن تتصدر حتى ${lead} قطع في الوقت نفسه. العرض الفائز يذهب إلى خزينة الدولة.`,
  kinds: { street: "شارع", island: "جزيرة", port: "ميناء" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "في المزاد الآن",
  endsIn: (s: string) => `ينتهي بعد ${s}`,
  ending: "يُغلق…",
  reserve: (v: number) => `يبدأ من ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`,
  noBids: "لا عروض بعد",
  bids: (k: number) => (k === 1 ? "عرض واحد" : `${k} عروض`),
  youLead: "أنت المتصدر",
  bid: "قدّم عرضًا",
  minBid: (v: number) => `الحد الأدنى ${n(v)}`,
  showMap: "أظهر على الخريطة",
  free: (v: number, held: number) => `متاح: ${n(v)} TIDE${held ? ` · في العروض: ${n(held)}` : ""}`,
  buyTide: "اشترِ TIDE",
  toName: "فزت! امنحه اسمًا",
  namePh: "الاسم الفخري (3–28 حرفًا)",
  save: "سمِّه",
  hall: "قاعة الأسماء",
  hallEmpty: "لا أسماء بعد. الأولى يُفاز بها الآن.",
  namedBy: (who: string) => `سمّاه ${who}`,
  waiting: (who: string) => `فاز به ${who}، والاسم قريبًا`,
  clear: "مسح",
  signIn: "سجّل الدخول لتقدّم عرضًا",
  honor: (name: string, who: string) => `«${name}» · اسم فخري من ${who}`,
  toast: {
    bid: (v: number) => `قُدّم العرض: ${n(v)} TIDE. حظًا موفقًا!`,
    named: (s: string) => `«${s}» على الخريطة الآن.`,
    cleared: "مُسح الاسم.",
  },
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "غير موجود.",
    closed: "هذه القطعة مغلقة.",
    low: "عرضك أقل من الحد الأدنى.",
    limit: "أنت تتصدر بالفعل أكبر عدد مسموح من القطع.",
    insufficient: "لا توجد TIDE حرة كافية.",
    name: "استخدم 3–28 حرفًا وأرقامًا ومسافات و - و ' (بلا روابط أو أسماء علامات تجارية).",
    named: "لديه اسم بالفعل.",
    taken: "هذا الاسم موجود على الخريطة بالفعل.",
    forbidden: "المؤسس وحده يمكنه ذلك.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<NamingError, string>,
};
