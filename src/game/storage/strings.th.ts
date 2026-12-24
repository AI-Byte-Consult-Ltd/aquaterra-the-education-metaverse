import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const th: StorageStrings = {
  n,
  tab: "โกดัง",
  intro: (free: number, fee: number, wh: number) =>
    `คลังเก็บของคุณเก็บได้ ${n(free)} หน่วยฟรี เกินจากนั้นเมืองคิดค่าเช่า: ${fee} TIDE ต่อวันต่อทุก 1,000 หน่วยที่เกินพื้นที่ โกดังแต่ละหลังเพิ่ม ${n(wh)} หน่วย ขาย ส่ง หรือนำสิ่งที่ไม่ต้องการไปก่อสร้าง`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} หน่วย`,
  rent: (r: number) => (r > 0 ? `ค่าเช่าตอนนี้: ${n(r)} TIDE ต่อวัน` : "ไม่มีค่าเช่า: ทุกอย่างเก็บได้พอ"),
  over: (u: number) => `เกินพื้นที่ ${n(u)} หน่วย`,
  warehouses: (k: number, max: number) => `โกดัง: ${k} / ${max}`,
  build: (p: number) => `สร้างโกดัง · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `จ่ายค่าเช่าแล้ว: ${n(t)} TIDE${g > 0 ? ` + สินค้ามูลค่า ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "เมื่อ TIDE อิสระไม่พอค่าเช่า ส่วนที่เหลือจะจ่ายด้วยสินค้าที่คุณมีมากที่สุด (เข้าคลังเก็บของรัฐ)",
  goods: "ในคลังเก็บของคุณ",
  empty: "คลังเก็บของคุณว่างเปล่า",
  signIn: "เข้าสู่ระบบเพื่อดูคลังเก็บของคุณ",
  built: "สร้างโกดังแล้ว: มีพื้นที่มากขึ้น",
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    limit: "คุณมีโกดังครบจำนวนที่อนุญาตแล้ว",
    insufficient: "TIDE อิสระไม่พอ",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<StorageError, string>,
};
