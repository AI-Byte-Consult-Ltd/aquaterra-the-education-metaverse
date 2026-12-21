import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} ي ${h} س` : h ? `${h} س ${m} د` : `${m} د`;
};

export const ar: SeasonStrings = {
  n,
  days,
  title: "المواسم",
  short: "تذكرة الموسم",
  seasonName: (k: string) => `موسم ${({ tides: "المدّ", embers: "الجمر", bloom: "الإزهار", stars: "النجوم", harvest: "الحصاد", storms: "العواصف", lanterns: "الفوانيس", frost: "الصقيع" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s: number) => `الموسم ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "في كل موسم تضع المدينة مهامًا. ازرع، واصطد، وتمشَّ على الشاطئ، وابحث عن الكنوز، وسافر، وابنِ: كل ما تفعله فعلًا يُحسب. اكسب XP، واصعد 20 مستوى، واجمع المكافآت. مع التذكرة الذهبية يدفع كل مستوى أكثر، إضافة إلى آثار NICS.",
  signIn: "سجّل الدخول لتلعب الموسم",
  endsIn: (s: string) => `ينتهي بعد ${s}`,
  level: (l: number, max: number) => `المستوى ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `${n(x)} XP حتى المستوى التالي`,
  maxed: "بلغت أعلى مستوى",
  checkin: (xp: number) => `تسجيل الحضور اليومي · +${xp} XP`,
  checkedIn: "سجّلت حضورك اليوم",
  checkins: (c: number) => `${c} تسجيل حضور هذا الموسم`,
  claimAll: (k: number) => (k === 1 ? "اجمع مكافأة واحدة" : `اجمع ${k} مكافآت`),
  nothingToClaim: "لا مكافآت بانتظارك",
  gold: "التذكرة الذهبية",
  goldOwned: "التذكرة الذهبية مفعّلة",
  buyGold: (p: number) => `احصل على التذكرة الذهبية · ${n(p)} TIDE`,
  goldNote: "TIDE أكثر في كل مستوى وآثار NICS في المستويين 10 و20. تسترد ثمنها عندما تبلغ القمة.",
  trackFree: "مجاني",
  trackGold: "ذهبي",
  rewardFind: { rare: "لقية نادرة", relic: "أثر NICS" } as Record<string, string>,
  missionsTitle: "مهام الموسم",
  missions: {
    harvest: "احصد حقولك",
    haul: "اجلب صيدًا من البحر",
    comb: "تمشَّ على الشاطئ",
    dig: "انقّب في البحث عن الكنز",
    travel: "سافر حول العالم",
    plot: "اشترِ قطع أرض",
    reserve: "بع المحاصيل للاحتياطي",
    set: "أكمل مجموعة في المتحف",
    treasure: "اعثر على كنز من NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "تم",
  go: "اذهب",
  leadersTitle: "متصدرو الموسم",
  noLeaders: "سجّل حضورك لتنضم إلى جدول الموسم.",
  checkinToast: (xp: number) => `سُجّل الحضور: +${xp} XP`,
  passToast: "التذكرة الذهبية مفعّلة. استمتع بالموسم!",
  claimToast: (k: number, tide: number) => `${k === 1 ? "جُمعت مكافأة واحدة" : `جُمعت ${k} مكافآت`}: +${n(tide)} TIDE`,
  findToast: (k: number) => `و${k === 1 ? "لقية واحدة" : `${k} لقى`} لصندوق متحفك`,
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    done: "سجّلت حضورك اليوم بالفعل.",
    owned: "لديك التذكرة الذهبية لهذا الموسم بالفعل.",
    insufficient: "لا توجد TIDE حرة كافية.",
    nothing: "لا مكافآت بانتظارك بعد.",
    busy: "لحظة، حاول مرة أخرى.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "حدث خطأ ما.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  },
};
