import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ar: OrbitStrings = {
  tide,
  n,
  title: "المدار",
  short: "المدار",
  backToWorld: "العودة إلى العالم",
  intro:
    "فوق AquaTerra يدور النظام الشمسي. كواكبه وأقماره وكويكباته تضم 10,000 حق تعدين: Milky Way Marvels. أعد حقك إلى الوطن عبر ميناء التراث واستخرج مورده كل يوم. احتياطي AquaTerra يشتري ما تستخرجه مقابل Tide.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} حق · ${n(owned)} أُعيدت إلى الوطن · ${n(miners)} ${miners === 1 ? "معدّن" : "معدّنين"}`,
  notLoaded: "خرائط السماء ما زالت تُرسم من سجلات NFT. عد بعد بضع دقائق.",
  tapHint: "المس كوكبًا لترى أقماره وحقوقه.",
  sun: "الشمس",
  belt: "حزام الكويكبات",
  outer: "النظام الشمسي الخارجي",
  bodies: (k: number) => `${n(k)} ${k === 1 ? "جرم" : "أجرام"}`,
  claims: (k: number) => `${n(k)} ${k === 1 ? "حق" : "حقوق"}`,
  home: (k: number) => `${n(k)} في الوطن`,
  rarity: (r: number) => ["", "شائع", "غير شائع", "نادر", "ملحمي", "أسطوري", "خرافي"][r] ?? "",
  free: "ما زال على الشبكة",
  yours: "لك",
  resources: "الموارد",
  perUnit: (p: number) => `${p} TIDE للوحدة`,
  bring: "أعد حقًا إلى الوطن",
  bringNote: "تملك NFT من Milky Way Marvels؟ اربط محفظتك في ميناء التراث وبادله: يصبح الحق نفسه هنا.",
  mine: "حقوقي",
  mineAll: "عدّن كل الحقوق",
  minedToday: "عُدّن اليوم",
  perDay: (u: number, res: string) => `${n(u)} ${res} في اليوم`,
  noClaims: "ليست لديك حقوق بعد.",
  hold: "عنبري",
  holdEmpty: "العنبر فارغ. عدّن حقوقك لتملأه.",
  sell: "بيع",
  worth: (v: number) => `قيمته ${tide(v)}`,
  mined: (k: number) => `عُدّن ${n(k)} ${k === 1 ? "حق" : "حقوق"}. الموارد في عنبرك.`,
  sold: (units: number, res: string, t: number, tax: number) => `بِيع ${n(units)} ${res} مقابل ${tide(t)}. ${tax}% ضريبة دخل تذهب إلى خزينة الدولة.`,
  resets: (iso: string) => `التعدين التالي بعد ${hoursTo(iso)}`,
  history: "النشاط الأخير",
  logMine: (u: number, res: string) => `عُدّن ${n(u)} ${res}`,
  logSell: (u: number, res: string, t: number) => `بِيع ${n(u)} ${res} مقابل ${tide(t)}`,
  signIn: "سجّل الدخول لترى حقوقك وتعدّنها.",
  soon: "قريبًا: رحلات استكشاف من الميناء الفضائي.",
  close: "إغلاق",
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "هذا الجرم ليس على الخرائط.",
    mined_today: "كل حقوقك عُدّنت اليوم. عد غدًا.",
    no_claims: "ليست لديك حقوق بعد. أعد واحدًا إلى الوطن عبر ميناء التراث.",
    nothing: "لا يوجد شيء من هذا المورد في عنبرك.",
    units: "ليس لديك هذا العدد من الوحدات.",
    too_little: "أقل من أن يُباع: لن يساوي TIDE كاملة.",
    action: "حدث خطأ ما.",
    network: "مشكلة في الاتصال. تحقق من الإنترنت وحاول مرة أخرى.",
  },
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} س ${m} د` : `${m} د`;
};
