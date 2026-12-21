import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} س ${m} د` : m ? `${m}m ${s % 60}s` : `${s % 60}s`;
};

export const ar: HuntStrings = {
  n,
  dur,
  title: "البحث عن كنز NICS",
  short: "البحث عن الكنز",
  intro:
    "أخفى NICS كنزًا في قطعة واحدة من المدينة. اشترِ تذكرة، وسافر إلى الحي، وانقّب. كل حفرة تخبرك كم أنت قريب وتدلك على الاتجاه. أول من يستخرجه يأخذ صندوق الجوائز كاملًا وأثرًا نادرًا من NICS لمتحف البحر.",
  signIn: "سجّل الدخول لتنضم إلى البحث",
  hiddenIn: "الكنز مخبأ في",
  prize: "الجائزة",
  pool: (pool: number, base: number) => `${n(pool)} من التذاكر + ${n(base)} من الاحتياطي`,
  endsIn: (s: string) => `ينتهي بعد ${s}`,
  nextIn: (s: string) => `البحث التالي بعد ${s}`,
  hunters: (h: number, d: number) => `${h} ${h === 1 ? "باحث" : "باحثين"} · ${d} ${d === 1 ? "حفرة" : "حفر"}`,
  ticket: (price: number, digs: number) => `اشترِ تذكرة · ${n(price)} TIDE · ${digs} حفر`,
  tickets: (have: number, max: number) => `التذاكر ${have}/${max}`,
  digsLeft: (d: number) => (d === 1 ? "بقيت حفرة واحدة" : `بقيت ${d} حفر`),
  free: (v: number) => `${n(v)} TIDE حرة`,
  youAreIn: (d: string) => `أنت في ${d}`,
  away: (d: string) => `سافر إلى ${d} لتنقّب`,
  goThere: "اذهب إلى هناك على الخريطة",
  tapPlot: "المس قطعة على الخريطة لتختار مكان الحفر.",
  dig: "احفر هنا",
  plotNo: (id: number) => `القطعة رقم ${id}`,
  heat: { found: "كنز!", hot: "ساخن", warm: "دافئ", cool: "بارد", cold: "متجمد" },
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" },
  dirName: { n: "الشمال", ne: "الشمال الشرقي", e: "الشرق", se: "الجنوب الشرقي", s: "الجنوب", sw: "الجنوب الغربي", w: "الغرب", nw: "الشمال الغربي", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: اتجه نحو ${dir}` : heat),
  foundToast: (prize: number) => `وجدت كنز NICS! +${n(prize)} TIDE`,
  relic: (name: string) => `وأثرًا من NICS: ${name}`,
  ticketToast: "اشتُريت التذكرة. حظًا موفقًا!",
  wonBy: (name: string) => `وجده ${name}`,
  notFound: "لم يجده أحد هذه المرة. الصندوق ينتظر البحث التالي.",
  legend: "حفرك",
  others: "حفرها باحثون آخرون",
  winnersTitle: "من وجدوا الكنوز",
  noWinners: "لم يُعثر على كنز بعد. كن الأول.",
  yourWins: (w: number) => (w === 1 ? "وجدت كنزًا واحدًا" : `وجدت ${w} كنوز`),
  rulesTitle: "كيف يعمل",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `التذكرة تكلف ${n(r.ticket)} TIDE وتمنح ${r.digs} حفر. حتى ${r.maxTickets} تذاكر في كل بحث. مال التذاكر يذهب إلى صندوق الجوائز.`,
    "يمكنك الحفر فقط في الحي الذي تقف فيه. سافر إليه أولًا.",
    "ساخن يعني قريب جدًا، دافئ قريب، بارد بعيد، متجمد بعيد جدًا. السهم يشير إلى الكنز. الشمال في الأعلى.",
    `من يجده يربح الصندوق إضافة إلى ${n(r.base)} TIDE من الاحتياطي وأثرًا نادرًا من NICS. البحث يستمر ${r.hours} ساعة؛ وإن لم يجد أحد الكنز، ينتقل الصندوق إلى البحث التالي.`,
  ],
  relics: { prism: "منشور NICS", seed: "بذرة NICS" } as Record<string, string>,
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    closed: "انتهى هذا البحث. التالي يبدأ قريبًا.",
    limit: "لديك بالفعل أكبر عدد من التذاكر لهذا البحث.",
    insufficient: "لا توجد TIDE حرة كافية.",
    not_found: "اختر قطعة أرض في حي البحث.",
    away: "سافر إلى حي البحث أولًا.",
    no_digs: "لم تبقَ حفر. اشترِ تذكرة.",
    dug: "حفرت هناك بالفعل.",
    busy: "لحظة، حاول مرة أخرى.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "حدث خطأ ما.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  },
};
