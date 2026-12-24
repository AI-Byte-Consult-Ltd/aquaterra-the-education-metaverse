import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const th: RichStrings = {
  tide,
  title: "ผู้อยู่อาศัยที่มั่งคั่งที่สุด",
  intro:
    "ผู้อยู่อาศัยทุกคนของ AquaTerra World เรียงตามทรัพย์สินสุทธิเป็น Tide สดจากบัญชีของเมือง: ไม่มีตัวเลขใดเป็นการประมาณ",
  formula: "ทรัพย์สินสุทธิ = TIDE ในกระเป๋า + ที่ดินตามราคาที่จ่าย + เงินที่ลงในอาคาร + การขนส่งที่ซื้อ (สถานี ท่าเรือ สนามบิน ถนน) + เงินฝากธนาคาร − หนี้ธนาคารที่ค้างอยู่",
  rank: "#",
  resident: "ผู้อยู่อาศัย",
  worth: "ทรัพย์สินสุทธิ",
  tide_: "TIDE",
  land: "ที่ดิน",
  buildings: "อาคาร",
  bank: "ธนาคาร",
  unnamed: "ผู้อยู่อาศัยไม่มีชื่อ",
  founder: "ผู้ก่อตั้ง",
  plots: (k: number) => `ที่ดิน ${n(k)} แปลง`,
  houses: (k: number) => `สร้างแล้ว ${n(k)}`,
  debt: (v: number) => `หนี้ ${tide(v)}`,
  transport: (v: number, n: number) => `การขนส่ง ${tide(v)} · ${n} เส้นทาง`,
  deposit: (v: number) => `เงินฝาก ${tide(v)}`,
  total: (k: number) => `ผู้อยู่อาศัยที่มีทรัพย์สิน ${n(k)} คน`,
  updated: (at: string) => `อัปเดตเมื่อ ${new Date(at).toLocaleString("th", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "ยังไม่มีใครเป็นเจ้าของอะไร มาเป็นคนแรกกัน",
  error: "ตอนนี้บัญชีของเมืองไม่ตอบ ลองอีกครั้งในหนึ่งนาที",
  retry: "ลองอีกครั้ง",
  join: "มาเป็นผู้อยู่อาศัย",
  join2: "สมัครด้วยอีเมล รับ 1,000 TIDE แล้วซื้อที่ดินแปลงแรกของคุณ",
  world: "เปิดโลก",
  back: "กลับสู่โลก",
};
