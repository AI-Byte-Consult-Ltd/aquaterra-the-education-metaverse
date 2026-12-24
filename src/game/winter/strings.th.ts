import type { WinterStrings } from "./strings";

export const th: WinterStrings = {
  greeting: "สวัสดีปีใหม่!",
  until: "วันหยุดฤดูหนาวใน AquaTerra ถึง 5 มกราคม",
  snow: "หิมะโปรยปราย",
  gift: (n: number) => `ของขวัญวันหยุดของคุณ: ${n} TIDE`,
  open: "เปิด",
  opened: (n: number) => `สวัสดีปีใหม่! ${n} TIDE จากกองทุนสำรอง AquaTerra`,
  cropNote: "ปลูกได้ถึง 5 มกราคม เก็บเกี่ยวภายหลังเมื่อไรก็ได้",
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    claimed: "คุณได้รับของขวัญนี้แล้ว",
    over: "วันหยุดจบแล้ว",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า ลองอีกครั้งภายหลัง",
    network: "ไม่มีการเชื่อมต่อ ลองอีกครั้ง",
  },
};
