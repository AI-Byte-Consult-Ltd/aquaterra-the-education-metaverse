import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} ي ${h} س` : h ? `${h} س ${m} د` : `${m} د`;
};

export const ar: GarageStrings = {
  n,
  span,
  title: "المرآب والطرق التجارية",
  short: "المرآب والطرق",
  intro:
    "عجلاتك وأشرعتك وأجنحتك الخاصة. انقل البضائع من مخزنك إلى أحياء أخرى وبعها هناك بعلاوة على المسافة، أو شارك في سباق اليوم واربح الجائزة.",
  tabs: { garage: "المرآب", routes: "الطرق التجارية", race: "السباق" } as Record<string, string>,
  vehicle: { scooter: "دراجة نارية صغيرة", car: "سيارة رياضية", truck: "شاحنة", yacht: "يخت", jet: "طائرة خاصة", sleigh: "زلاجة" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v: number) => `${n(v)} خانة/ساعة`,
  hold: (v: number) => `السعة ${n(v)} وحدة`,
  noRace: "لا تشارك في السباقات",
  buy: (p: number) => `اشترِ · ${n(p)} TIDE`,
  owned: "في مرآبك",
  routesIntro: (base: number, per: number, max: number, wanted: number) =>
    `حمّل البضائع من مخزنك وانقلها من حيث تقف إلى حي آخر. تُباع هناك بسعر الاحتياطي +${base}%، إضافة إلى 1% لكل ${per} خانة (حتى +${max}%)، و+${wanted}% أخرى للبضائع التي يطلبها الحي اليوم.`,
  from: (d: string) => `من ${d}`,
  needVehicle: "اشترِ مركبة من المرآب أولًا.",
  emptyStore: "مخزنك فارغ. احصد مزرعة أو اجلب صيدًا من البحر.",
  pickVehicle: "المركبة",
  pickGood: "البضائع",
  pickUnits: "الوحدات",
  pickTo: "الوجهة",
  wanted: "مطلوبة اليوم",
  premium: (p: number) => `+${p}%`,
  estimate: (v: number, h: number) => `≈ ${v.toFixed(2)} TIDE عند الوصول · ${h.toFixed(1)} ساعة`,
  go: "أرسل",
  runs: "على الطريق",
  arrives: (s: string) => `تصل بعد ${s}`,
  arrived: "وصلت",
  sold: (v: number) => `بِيعت مقابل ${n(v)} TIDE`,
  unload: "أفرغ وبِع",
  today: (k: number, max: number) => `${k}/${max} رحلات اليوم`,
  earned: (v: number) => `الربح من الطرق: ${n(v)} TIDE`,
  raceIntro: (fee: number, bonus: number) =>
    `سباق واحد في اليوم. شارك بإحدى مركباتك مقابل ${n(fee)} TIDE؛ ويُجرى السباق عند نهاية اليوم (UTC). السرعة تهم، والحظ أيضًا. الجوائز: 60% / 25% / 15% من الصندوق، ويضيف الاحتياطي ${n(bonus)} TIDE للفائز.`,
  pool: (v: number) => `صندوق الجوائز: ${n(v)} TIDE`,
  startsIn: (s: string) => `السباق بعد ${s}`,
  enter: (k: string) => `شارك بـ${k}`,
  entered: (k: string) => `تتسابق بـ${k}`,
  runners: "على خط الانطلاق",
  noRunners: "لم يشارك أحد بعد. كن الأول.",
  last: (d: string) => `السباق الأخير · ${d}`,
  won: (v: number) => `الربح من السباقات: ${n(v)} TIDE`,
  signIn: "سجّل الدخول لتقود",
  toast: {
    bought: "المركبة في مرآبك.",
    started: (h: number) => `على الطريق · ${h.toFixed(1)} ساعة`,
    delivered: (k: number, v: number) => `${k === 1 ? "بِيعت حمولة واحدة" : `بِيعت ${k} حمولات`} مقابل ${n(v)} TIDE`,
    entered: "أنت على خط الانطلاق. حظًا موفقًا!",
  },
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "غير موجود.",
    owned: "لديك هذه بالفعل.",
    insufficient: "لا توجد TIDE حرة كافية.",
    no_vehicle: "تحتاج هذه المركبة أولًا.",
    busy: "هذه المركبة على الطريق.",
    limit: "لا مزيد من الرحلات اليوم.",
    units: "كم وحدة؟",
    hold: "لا يتسع ذلك في السعة.",
    nothing: "لا توجد بضائع كافية في مخزنك.",
    not_ready: "لم يصل شيء بعد.",
    no_race: "الطائرات لا تتسابق.",
    entered: "أنت مشارك في سباق اليوم بالفعل.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<GarageError, string>,
};
