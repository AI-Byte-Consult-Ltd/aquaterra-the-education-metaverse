import type { HandleError } from "./api";
import type { HandleStrings } from "./strings";

export const th: HandleStrings = {
  label: "@handle ของคุณ",
  hint: "ไม่ซ้ำใคร ใช้ตัวอักษรละติน ตัวเลข และ _ (3–20) ผู้อยู่อาศัยส่ง Tide ให้คุณด้วยสิ่งนี้",
  pickTitle: "เลือก @handle ของคุณ",
  pickIntro: "ชื่อของคุณซ้ำกับคนอื่นได้ แต่ @handle ซ้ำไม่ได้ ผู้อยู่อาศัยคนอื่นใช้ค้นหาคุณและส่ง Tide ให้คุณ",
  suggested: "เราสร้างอันนี้จากชื่อของคุณ ใช้ต่อหรือพิมพ์เองก็ได้",
  autoNote: "สร้างจากชื่อของคุณ เปลี่ยนฟรีได้หนึ่งครั้ง",
  nextChange: (date: string) => `เปลี่ยนได้อีกครั้งวันที่ ${date}`,
  checking: "กำลังตรวจสอบ…",
  free: (h: string) => `@${h} ว่างอยู่`,
  save: "บันทึก",
  saved: "บันทึกแล้ว",
  keep: "ใช้อันนี้และดำเนินการต่อ",
  changed: (h: string) => `@handle ของคุณคือ @${h} แล้ว`,
  searchHint: "พิมพ์ @handle หรือชื่อ",
  noMatches: "ไม่พบผู้อยู่อาศัย",
  errors: {
    session: "เซสชันของคุณหมดอายุแล้ว กรุณาเข้าสู่ระบบอีกครั้ง",
    format: "ใช้ตัวอักษรละติน ตัวเลข หรือ _ 3–20 ตัว (ห้ามมี _ ที่ต้นหรือท้าย)",
    reserved: "@handle นี้สงวนไว้",
    taken: "@handle นี้ถูกใช้แล้ว ลองอันอื่น",
    too_soon: "คุณเพิ่งเปลี่ยน @handle ไป กรุณารอก่อน",
    network: "การเชื่อมต่อมีปัญหา ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง",
  } satisfies Record<HandleError, string>,
};
