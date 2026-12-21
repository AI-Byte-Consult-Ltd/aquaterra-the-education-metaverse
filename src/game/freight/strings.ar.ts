import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} ي ${h} س` : h ? `${h} س ${m} د` : `${m} د`;
};

export const ar: FreightStrings = {
  n,
  span,
  title: "شحن المدينة",
  short: "الشحن",
  intro:
    "شحنات كبيرة عبر العالم. كل يوم تنشر الأحياء عقود شحن: تحتاج حمولة من سلعة واحدة وتدفع أكثر من سعر الاحتياطي. اشحن من حي تدير فيه شركة أو مزرعة. القطارات والعبّارات رخيصة لكنها تحتاج محطة أو ميناء في الطرفين، لذا تفوز المصانع القريبة من السكك والأرصفة.",
  tabs: { contracts: "العقود", shipments: "الشحنات" } as Record<string, string>,
  mode: { truck: "شاحنة", train: "قطار شحن", ferry: "عبّارة شحن" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} خانة/ساعة · ${rate}% من القيمة لكل 100 خانة · حتى ${n(max)} وحدة`,
  needs: { truck: "طرق، على اليابسة نفسها", train: "محطة في الطرفين", ferry: "ميناء في الطرفين" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `عقود جديدة بعد ${s}`,
  moved: (u: number) => `${n(u)} وحدة نُقلت هذا الأسبوع`,
  ship: "اشحن",
  from: "من",
  by: "بواسطة",
  units: "الوحدات",
  noOrigin: "تشحن من أحياء تدير فيها شركة أو مزرعة. أنشئ واحدة في الصناعة أو المزارع أولًا.",
  noRoute: "لا خط من هنا: لا يابسة مشتركة ولا محطة ولا ميناء.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE عند التسليم · رسوم ${n(fee)} TIDE · ${h.toFixed(1)} ساعة`,
  have: (u: number) => `لديك ${n(u)}`,
  full: "مكتمل",
  today: (k: number, max: number) => `${k}/${max} شحنات اليوم`,
  hubShare: (p: number) => `${p}% من رسوم القطار أو العبّارة تذهب إلى مالك المحطة أو الميناء الذي تشحن منه.`,
  shipments: "شحناتك",
  none: "لا شحنات بعد.",
  arrives: (s: string) => `تصل بعد ${s}`,
  arrived: "وصلت",
  paid: (v: number) => `دُفع ${n(v)} TIDE`,
  unload: "أفرغ واقبض",
  earned: (v: number) => `ربح الشحن: ${n(v)} TIDE`,
  signIn: "سجّل الدخول لتشحن",
  toast: {
    sent: (h: number, fee: number) => `في الطريق · ${h.toFixed(1)} ساعة · رسوم ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `${k === 1 ? "سُلّمت شحنة واحدة" : `سُلّمت ${k} شحنات`} · ${n(v)} TIDE`,
  },
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "هذا العقد لم يعد موجودًا.",
    mode: "هذا الخط لا يعمل بين هذين الحيين.",
    origin: "اختر حيًا تدير فيه شركة أو مزرعة.",
    limit: "لا مزيد من الشحنات اليوم.",
    units: "كم وحدة؟",
    too_big: "أكبر من حمولة واحدة من هذا النوع.",
    full: "العقد لا يحتاج هذا العدد.",
    insufficient: "لا توجد TIDE حرة كافية للرسوم.",
    nothing: "لا توجد بضائع كافية في مخزنك.",
    not_ready: "لم يصل شيء بعد.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<FreightError, string>,
};
