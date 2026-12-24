import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`;
};

export const th: CensusStrings = {
  n,
  span,
  title: "อันดับเขต",
  short: "อันดับเขต",
  intro:
    "เขตไหนคึกคักที่สุด บ้านทุกหลังบนที่ดินที่มีเจ้าของนำผู้อยู่อาศัยมาสู่เมือง ฟาร์มและกิจการทุกแห่งสร้างงาน ทุกสัปดาห์สำมะโนจะบันทึกอันดับ: เจ้าของที่ดินในเขตอันดับหนึ่งและเขตที่ไต่ขึ้นมากที่สุดแบ่งรางวัลจากกองทุนสำรอง",
  census: (k: number) => `สำมะโนครั้งที่ ${k}`,
  nextIn: (s: string) => `สำมะโนครั้งหน้าในอีก ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE สำหรับเขตอันดับหนึ่ง · 🚀 ${n(rising)} TIDE สำหรับเขตที่ไต่ขึ้นมากที่สุด`,
  lastAwards: "สำมะโนครั้งล่าสุด",
  award: { top: "อันดับหนึ่ง", rising: "ไต่ขึ้นมากที่สุด" } as Record<string, string>,
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE ให้เจ้าของที่ดิน ${owners} คน`,
  youWon: (all: number, last: number) => `คุณได้จากสำมะโน ${n(all)} TIDE${last ? ` (ครั้งล่าสุด ${n(last)})` : ""}`,
  people: "ผู้อยู่อาศัย",
  jobs: "งาน",
  owners: "เจ้าของ",
  owned: (p: number, t: number) => `มีเจ้าของ ${n(p)} / ${n(t)} แปลง`,
  mine: (k: number) => `คุณมี ${k}`,
  levels: ["ชายแดน", "นิคม", "เมืองเล็ก", "เมืองใหญ่", "มหานคร"],
  onlyMine: "เขตของฉัน",
  all: "ทุกเขต",
  empty: "ช่วยให้เขตของคุณไต่อันดับ: สร้างบ้าน เปิดฟาร์มและกิจการ",
  toMap: "หาที่ดินบนแผนที่",
};
