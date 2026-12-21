import type { OrderError } from "./api";
import type { OrderStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ar: OrderStrings = {
  n,
  tide,
  title: "طلبات المدينة",
  short: "الطلبات",
  backToWorld: "العودة إلى العالم",
  intro:
    "كل يوم ينظر NICS AI إلى ما تحتاجه المدينة وينشر طلبات: محاصيل لوليمة، وطوب لجسر، وسمك لسوق الميناء. سلّم من مخزنك فتدفع المدينة أكثر من الاحتياطي. تنتهي الطلبات عند منتصف الليل بتوقيت UTC، سواء اكتملت أم لا.",
  nics: "NICS AI، مخطط المدينة",
  today: "طلبات اليوم",
  none: "لا طلبات اليوم.",
  endsIn: (h: number, m: number) => `طلبات جديدة بعد ${h} س ${m} د`,
  projects: {
    feast: "وليمة المؤسسين", canteen: "مقاصف المدارس", foodbank: "بنك الطعام في المدينة", festival: "مهرجان الحصاد",
    fishmarket: "سوق السمك في الميناء", harbourfeast: "وليمة الميناء",
    bridge: "جسر جديد", school: "مدرسة جديدة", harbour: "أعمال الميناء", clinic: "عيادة جديدة", library: "مكتبة المدينة", seawall: "الجدار البحري",
    foundry: "مسبك المدينة", roads: "إصلاح الطرق", station: "المحطة الجديدة", workshop: "ورش المدينة",
  } as Record<string, string>,
  need: (q: number, good: string, project: string) => `${n(q)} ${good} من أجل ${project}`,
  pays: (r: number, p: number, pct: number) => `يدفع ${n(r)} TIDE للوحدة (الاحتياطي ${n(p)}، +${pct - 100}%)`,
  progress: (d: number, q: number, s: number) => `سُلّم ${n(d)} من ${n(q)} · ${n(s)} ${s === 1 ? "مورّد" : "مورّدين"}`,
  filled: "اكتمل. شكرًا لك!",
  youHave: (h: number) => `لديك ${n(h)}`,
  deliver: (u: number, t: number) => `سلّم ${n(u)} مقابل ${tide(t)}`,
  howToGet: "ازرعه في مزرعة، أو اصنعه في الصناعة، أو اشترِه من السوق.",
  signIn: "سجّل الدخول لتسلّم للمدينة.",
  rules: (share: number, cap: number, tax: number) =>
    `مقيم واحد يملأ ${share}% من الطلب على الأكثر ويربح حتى ${tide(cap)} في اليوم من الطلبات. الدفع من احتياطي AquaTerra؛ و${tax}% ضريبة دخل تذهب إلى خزينة الدولة. البضائع المسلَّمة تستخدمها المدينة.`,
  earned: (v: number, cap: number) => `الربح من الطلبات اليوم: ${tide(v)} من ${tide(cap)}`,
  past: "الأيام الأخيرة",
  pastRow: (o: number, f: number, u: number, t: number) => `اكتمل ${f} من ${o} · ${n(u)} وحدة · دُفع ${tide(t)}`,
  workforce: "القوى العاملة",
  workforceIntro: (base: number) =>
    `منازلك تؤوي سكانًا من الشخصيات غير اللاعبة، وهم يعملون في شركاتك ومزارعك. مع عدد كافٍ من الناس يعمل كل شيء بأقصى سرعة؛ ومن دون أحد يعمل بنسبة ${base}%.`,
  people: "الناس في منازلك",
  jobs: "الوظائف في شركاتك ومزارعك",
  output: "الإنتاج",
  outputNote: (pct: number, people: number, jobs: number) =>
    jobs === 0 ? "لا وظائف بعد: أنشئ شركة أو ازرع حقلًا." : people >= jobs ? `مكتمل العمالة: السرعة ${pct}%.` : `ينقصك ${n(jobs - people)} ${jobs - people === 1 ? "عامل" : "عمال"}: السرعة ${pct}%. ابنِ منازل لتنمو.`,
  homes: "المنازل",
  noHomes: "لا منازل بعد. الكوخ يؤوي ناسًا؛ وناطحة السحاب أكثر بكثير.",
  homeKind: (k: string, level: number) => (k === "tower" ? `ناطحة سحاب، ${[0, 10, 30, 60][level] ?? 0} طابقًا` : k === "starter" ? "منزل البداية" : "كوخ"),
  peopleN: (v: number) => `${n(v)} ${v === 1 ? "شخص" : "أشخاص"}`,
  homeTable: (h: { starter: number; cottage: number; tower1: number; tower2: number; tower3: number }) =>
    `منزل البداية يؤوي ${h.starter}، والكوخ ${h.cottage}، وناطحة السحاب ${h.tower1} / ${h.tower2} / ${h.tower3} (10 / 30 / 60 طابقًا).`,
  jobTable: "الوظائف لكل شركة",
  farmJobs: "حقل", seaJobs: "حظيرة بحرية",
  city: (p: number, j: number) => `المدينة: ${n(p)} ساكن من الشخصيات غير اللاعبة، ${n(j)} وظيفة`,
  delivered: (u: number, t: number) => `سُلّم ${n(u)}: ${tide(t)} قبل الضريبة.`,
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "الطلب غير موجود.",
    expired: "انتهى هذا الطلب.",
    filled: "هذا الطلب مكتمل بالفعل.",
    share: "سلّمت حصتك من هذا الطلب. اترك بعضه لمقيمين آخرين.",
    cap: "بلغت حد اليوم لطلبات المدينة.",
    nothing: "ليس لديك شيء من هذا في مخزنك.",
    units: "عدد وحدات خاطئ.",
    too_little: "أقل من أن يُدفع.",
    action: "حدث خطأ ما.",
    network: "لا اتصال بمكتب المدينة. حاول مرة أخرى.",
  },
};
