import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "الآن" : s < 3600 ? `${Math.floor(s / 60)} د` : s < 86400 ? `${Math.floor(s / 3600)} س` : `${Math.floor(s / 86400)} ي`;
};

export const ar: SocialStrings = {
  n,
  ago,
  title: "ساحة المدينة",
  short: "ساحة المدينة",
  intro:
    "تعرّف إلى جيرانك. تحدث في دردشة المدينة أو في غرفة حيّك، وزر القطع ووقّع في سجلات زوارها، واضغط إعجاب للأماكن التي تحبها.",
  tabs: { chat: "الدردشة", visit: "زيارة وتوقيع", mine: "سجل زواري" } as Record<string, string>,
  city: "المدينة كلها",
  district: (d: string) => d,
  placeholder: "قل شيئًا لطيفًا…",
  send: "إرسال",
  noMessages: "لا رسائل بعد. ابدأ المحادثة.",
  report: "إبلاغ",
  reported: "تم الإبلاغ",
  remove: "حذف",
  chatRules: (max: number) => `نص عادي، حتى ${max} حرف، بلا روابط. ثلاثة بلاغات تخفي الرسالة.`,
  visitIntro: (tide: number, per: number) =>
    `زر القطع في حيّك ووقّع في سجلات زوارها: يحصل المالك على ${n(tide)} TIDE من الاحتياطي عن كل توقيع. حتى ${per} توقيعات في اليوم.`,
  signsToday: (k: number, max: number) => `${k}/${max} توقيع اليوم`,
  notePh: "اترك ملاحظة",
  sign: "وقّع",
  signed: "وُقّع اليوم",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} زيارة`,
  owner: (o: string) => `لـ ${o}`,
  popular: "القطع الأكثر إعجابًا",
  noPopular: "لا إعجابات بعد.",
  nothingToVisit: "لا توجد قطع للجيران لزيارتها هنا بعد.",
  mineIntro: (v: number, l: number) => `${n(v)} زائر · ${n(l)} إعجاب على قطعك`,
  noGuests: "لم يوقّع أحد في سجلات زوارك بعد.",
  myPlots: "قطعك",
  signIn: "سجّل الدخول لتشارك",
  toast: { signed: "تم التوقيع. سيراه المالك.", liked: "أعجبك", unliked: "أُزيل الإعجاب", reported: "شكرًا، تم الإبلاغ." },
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "غير موجود.",
    own: "هذه قطعتك أنت.",
    limit: "لا مزيد من التوقيعات اليوم.",
    link: "الروابط غير مسموحة.",
    empty: "اكتب شيئًا أولًا.",
    slow: "تمهّل قليلًا.",
    signed: "وقّعت عليها اليوم بالفعل.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<SocialError, string>,
};
