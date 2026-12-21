import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} ي ${h} س` : h ? `${h} س ${m} د` : `${m} د`;
};

export const ar: CensusStrings = {
  n,
  span,
  title: "تصنيف الأحياء",
  short: "تصنيف الأحياء",
  intro:
    "أي حي هو الأكثر حياة؟ كل منزل على قطعة مملوكة يجلب سكانًا للمدينة، وكل مزرعة ومصنع يجلب وظائف. كل أسبوع يدوّن الإحصاء التصنيف: مالكو الأراضي في الحي الأول وفي الحي الأكثر صعودًا يتقاسمون جائزة من الاحتياطي.",
  census: (k: number) => `الإحصاء رقم ${k}`,
  nextIn: (s: string) => `الإحصاء التالي بعد ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE للحي الأول · 🚀 ${n(rising)} TIDE لأكبر صعود`,
  lastAwards: "الإحصاء الأخير",
  award: { top: "المركز الأول", rising: "أكبر صعود" } as Record<string, string>,
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE لـ ${owners} ${owners === 1 ? "مالك أرض" : "من مالكي الأراضي"}`,
  youWon: (all: number, last: number) => `ربحت ${n(all)} TIDE من الإحصاءات${last ? ` (${n(last)} في المرة الأخيرة)` : ""}`,
  people: "سكان",
  jobs: "وظائف",
  owners: "مالكون",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} قطعة مملوكة`,
  mine: (k: number) => `تملك ${k}`,
  levels: ["تخوم", "مستوطنة", "بلدة", "مدينة", "حاضرة"],
  onlyMine: "أحيائي",
  all: "كل الأحياء",
  empty: "ساعد حيّك على الصعود: ابنِ منازل، وأنشئ مزارع ومصانع.",
  toMap: "ابحث عن أرض على الخريطة",
};
