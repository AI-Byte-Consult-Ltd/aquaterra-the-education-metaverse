import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ar: RichStrings = {
  tide,
  title: "أغنى المقيمين",
  intro:
    "كل مقيم في عالم AquaTerra، مرتّبًا حسب صافي ثروته بالـ Tide. مباشرة من سجل المدينة: لا شيء هنا تقديري.",
  formula: "صافي الثروة = TIDE في المحفظة + الأرض بالسعر المدفوع + المال المستثمر في المباني + النقل المشترى (محطات، موانئ، مطارات، طرق) + الوديعة المصرفية − الدين المصرفي المفتوح.",
  rank: "#",
  resident: "المقيم",
  worth: "صافي الثروة",
  tide_: "TIDE",
  land: "الأرض",
  buildings: "المباني",
  bank: "البنك",
  unnamed: "مقيم بلا اسم",
  founder: "المؤسس",
  plots: (k: number) => `${n(k)} ${k === 1 ? "قطعة" : "قطع"}`,
  houses: (k: number) => `${n(k)} مبنية`,
  debt: (v: number) => `دين ${tide(v)}`,
  transport: (v: number, n: number) => `نقل ${tide(v)} · ${n} ${n === 1 ? "خط" : "خطوط"}`,
  deposit: (v: number) => `وديعة ${tide(v)}`,
  total: (k: number) => `${n(k)} ${k === 1 ? "مقيم يملك" : "مقيمين يملكون"} عقارات`,
  updated: (at: string) => `آخر تحديث ${new Date(at).toLocaleString("ar-u-nu-latn", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "لا أحد يملك شيئًا بعد. كن الأول.",
  error: "السجل لا يستجيب الآن. حاول بعد دقيقة.",
  retry: "حاول مرة أخرى",
  join: "كن مقيمًا",
  join2: "سجّل ببريدك، واحصل على 1,000 TIDE، واشترِ أول قطعة لك.",
  world: "افتح العالم",
  back: "العودة إلى العالم",
};
