import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h} ชม. ${m} นาที` : m ? `${m} นาที ${x} วินาที` : `${x} วินาที`;
};

export const th: NamingStrings = {
  n,
  span,
  title: "ประมูลชื่อ",
  short: "ประมูลชื่อ",
  intro:
    "ใส่ชื่อของคุณบนแผนที่ AquaTerra World ทุกวันจะมีถนน เกาะ และท่าเรือไม่กี่แห่งเปิดประมูล 24 ชั่วโมง ผู้เสนอราคาสูงสุดได้สิทธิ์ตั้งชื่อเกียรติยศให้สถานที่นั้น ซึ่งผู้อยู่อาศัยทุกคนจะเห็นตลอดไป ที่อยู่ไม่เปลี่ยน: ชื่อของคุณจะอยู่เคียงข้างที่อยู่นั้น",
  raised: (v: number) => `ระดมทุนให้คลังของรัฐแล้ว ${n(v)} TIDE`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `แต่ละรายการเปิด ${hours} ชั่วโมง ราคาใหม่ต้องสูงกว่าราคานำ ${step}% การเสนอราคาใน ${snipe} นาทีสุดท้ายเพิ่มเวลาอีก ${snipe} นาที เมื่อมีคนเสนอสูงกว่า TIDE ของคุณจะกลับมาทันที คุณนำได้พร้อมกันไม่เกิน ${lead} รายการ ราคาที่ชนะเข้าคลังของรัฐ`,
  kinds: { street: "ถนน", island: "เกาะ", port: "ท่าเรือ" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "กำลังประมูลอยู่",
  endsIn: (s: string) => `สิ้นสุดในอีก ${s}`,
  ending: "กำลังปิด…",
  reserve: (v: number) => `เริ่มที่ ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`,
  noBids: "ยังไม่มีการเสนอราคา",
  bids: (k: number) => `เสนอราคา ${k} ครั้ง`,
  youLead: "คุณนำอยู่",
  bid: "เสนอราคา",
  minBid: (v: number) => `ขั้นต่ำ ${n(v)}`,
  showMap: "แสดงบนแผนที่",
  free: (v: number, held: number) => `อิสระ: ${n(v)} TIDE${held ? ` · อยู่ในการเสนอราคา: ${n(held)}` : ""}`,
  buyTide: "ซื้อ TIDE",
  toName: "คุณชนะ! ตั้งชื่อกันเลย",
  namePh: "ชื่อเกียรติยศ (3–28 ตัวอักษร)",
  save: "ตั้งชื่อ",
  hall: "หอแห่งชื่อ",
  hallEmpty: "ยังไม่มีชื่อ ชื่อแรก ๆ กำลังประมูลกันอยู่ตอนนี้",
  namedBy: (who: string) => `ตั้งชื่อโดย ${who}`,
  waiting: (who: string) => `${who} ชนะ ชื่อจะมาเร็ว ๆ นี้`,
  clear: "ล้าง",
  signIn: "เข้าสู่ระบบเพื่อเสนอราคา",
  honor: (name: string, who: string) => `“${name}” · ชื่อเกียรติยศโดย ${who}`,
  toast: {
    bid: (v: number) => `เสนอราคาแล้ว: ${n(v)} TIDE โชคดี!`,
    named: (s: string) => `“${s}” อยู่บนแผนที่แล้ว`,
    cleared: "ล้างชื่อแล้ว",
  },
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "ไม่พบ",
    closed: "รายการนี้ปิดแล้ว",
    low: "ราคาของคุณต่ำกว่าขั้นต่ำ",
    limit: "คุณนำครบจำนวนรายการที่อนุญาตแล้ว",
    insufficient: "TIDE อิสระไม่พอ",
    name: "ใช้ตัวอักษร ตัวเลข ช่องว่าง - และ ' 3–28 ตัว (ห้ามใช้ลิงก์หรือชื่อแบรนด์)",
    named: "มีชื่ออยู่แล้ว",
    taken: "ชื่อนี้อยู่บนแผนที่แล้ว",
    forbidden: "เฉพาะผู้ก่อตั้งเท่านั้นที่ทำสิ่งนี้ได้",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<NamingError, string>,
};
