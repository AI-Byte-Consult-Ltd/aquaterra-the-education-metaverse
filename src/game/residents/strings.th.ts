import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const th: ResidentsStrings = {
  avatarTitle: "อวาตาร์ของคุณ",
  chooseAvatar: "เลือกอวาตาร์",
  avatarIntro: "ผู้อยู่อาศัยคนอื่นเห็นคุณบนแผนที่แบบนี้ เปลี่ยนได้ทุกเมื่อในโปรไฟล์",
  styles: {
    drop: "หยดน้ำ",
    explorer: "นักสำรวจ",
    builder: "ช่างก่อสร้าง",
    sailor: "กะลาสี",
    scholar: "นักปราชญ์",
    pilot: "นักบิน",
    diver: "นักดำน้ำ",
    robot: "หุ่นยนต์",
    astronaut: "นักบินอวกาศ",
    wisp: "ดวงไฟวิญญาณ",
  } satisfies Record<AvatarStyle, string>,
  colour: "สี",
  visible: "แสดงฉันบนแผนที่ให้ผู้อยู่อาศัยคนอื่นเห็น",
  visibleHint: "เมื่อปิด จะไม่มีใครเห็นคุณบนแผนที่ แต่คุณยังเห็นตัวเอง",
  save: "บันทึกอวาตาร์",
  saving: "กำลังบันทึก…",
  saved: "บันทึกแล้ว",
  next: "ถัดไป",
  skip: "ข้ามไปก่อน",
  // on the map
  online: (n: number) => (n === 1 ? "ผู้อยู่อาศัยออนไลน์ 1 คน" : `ผู้อยู่อาศัยออนไลน์ ${n.toLocaleString("en")} คน`),
  recent: (n: number) => (n === 1 ? "ผู้อยู่อาศัย 1 คนใน 3 วันที่ผ่านมา" : `ผู้อยู่อาศัย ${n.toLocaleString("en")} คนใน 3 วันที่ผ่านมา`),
  aloneNow: "ตอนนี้ไม่มีผู้อยู่อาศัยคนอื่นออนไลน์",
  showResidents: "แสดงผู้อยู่อาศัย",
  hideResidents: "ซ่อนผู้อยู่อาศัย",
  residentAway: "ไม่อยู่",
  errors: {
    session: "เซสชันของคุณหมดอายุแล้ว กรุณาเข้าสู่ระบบอีกครั้ง",
    style: "เลือกอวาตาร์หนึ่งแบบ",
    hue: "เลือกหนึ่งสี",
    action: "ทำไม่ได้",
    network: "การเชื่อมต่อมีปัญหา ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง",
  } satisfies Record<ResidentsError, string>,
};
