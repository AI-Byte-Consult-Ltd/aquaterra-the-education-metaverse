import type { GrowthStrings } from "./growthStrings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const th: GrowthStrings = {
  all: "ปลูกทั้งหมด",
  allNote: "ปลูกพืชชนิดเดียวในแปลงว่างทั้งหมด เริ่มจากแปลงใหญ่ที่สุด",
  allButton: (fields: number, cost: number) => `ปลูก ${n(fields)} แปลงในราคา ${tide(cost)}`,
  plant: (cost: number, units: number) => `ปลูก · ${tide(cost)} → ${n(units)}`,
  yields: (units: number) => `ผลผลิต ${n(units)}`,
  allDone: (fields: number, cost: number, skipped: number) =>
    `ปลูกแล้ว ${n(fields)} แปลงในราคา ${tide(cost)}` + (skipped > 0 ? ` เหลือว่าง ${n(skipped)} แปลง` : ""),
  noMoney: "Tide อิสระไม่พอค่าเมล็ดพันธุ์",
  rare: "หายาก",
  rareNote: (now: number, max: number) => `พืชหายากแพงกว่าและทำรายได้มากกว่า คุณปลูกอยู่ ${n(now)} จาก ${n(max)}`,
  bonus: (pct: number) => `ผลผลิต +${pct}%: เป็นฟาร์มเดียวกับแปลงข้างเคียงของคุณ`,
  bonusNote: (pct: number, max: number) => `แปลงที่ติดกันนับเป็นฟาร์มเดียว: ผลผลิต +${pct}% ต่อแปลงที่เพิ่ม ไม่เกิน +${max}%`,
  nextDoor: "ที่ดินว่างข้างฟาร์มของคุณ",
  tiles: (t: number) => `${n(t)} ช่อง`,
  orders: "คำสั่งซื้อผลผลิต",
  ordersNote: "คำสั่งซื้อใหม่ทุกวันตามขนาดที่ดินของคุณ จ่ายมากกว่ากองทุนสำรอง",
  noOrders: "ส่งครบทุกคำสั่งซื้อแล้ว ของใหม่มาพรุ่งนี้",
  orderLine: (have: number, qty: number) => `ในยุ้งฉางมี ${n(have)} จาก ${n(qty)}`,
  hoursLeft: (h: number) => `เหลือ ${n(h)} ชม.`,
  deliver: (reward: number) => `ส่งมอบรับ ${tide(reward)}`,
  delivered: (reward: number) => `ส่งครบแล้ว: ${tide(reward)} หักภาษีเงินได้`,
  staff: (people: number, jobs: number, pct: number) => `คนงาน: ${n(people)} คนสำหรับ ${n(jobs)} งาน คุณเก็บเกี่ยวได้ ${pct}% ของผลผลิต`,
  staffHint: "สร้างบ้านเพื่อให้มีคนงานมากขึ้น",
};
