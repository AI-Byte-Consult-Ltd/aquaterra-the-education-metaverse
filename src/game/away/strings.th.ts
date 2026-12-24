import type { AwayStrings } from "./strings";

export const th: AwayStrings = {
  title: "ระหว่างที่คุณไม่อยู่",
  hours: (v: number) => `ชั่วโมง: ${v}`,
  days: (v: number) => `วัน: ${v}`,
  settled: (v: string) => `${v} เป็นเพื่อนบ้านใหม่ของคุณ`,
  built: (v: string) => `${v} สร้างบ้านใกล้คุณ`,
  tower: (v: string) => `${v} สร้างตึกระฟ้าใกล้คุณ`,
  see: "ไปดู",
  more: (v: number) => `เพื่อนบ้านใหม่คนอื่นใกล้ ๆ: ${v}`,
  passed: "ผ่าน",
  rejected: "ไม่ผ่าน",
  votes: (yes: number, no: number) => `เห็นด้วย: ${yes}, ไม่เห็นด้วย: ${no}`,
  prices: "ราคาผลผลิต",
  ready: (v: number) => `แปลงที่สุกแล้ว: ${v}`,
  harvest: "เก็บเกี่ยว",
  go: "กลับสู่โลกของฉัน",
};
