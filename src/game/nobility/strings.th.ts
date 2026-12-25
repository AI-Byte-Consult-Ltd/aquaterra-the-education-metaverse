import type { Rank, Tradition } from "./Arms";
import type { TitleError } from "./api";
import type { TitleStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");

export const th: TitleStrings = {
  title: "ยศและตราประจำตัว",
  about: "เกียรติยศสำหรับผู้ที่ต้องการ",
  intro: "ยศคือเกียรติยศ ไม่ให้เสียงโหวตและไม่ให้รายได้ สิ่งที่คุณจ่ายกลับเข้ากองทุนสำรอง",
  seen: "คนอื่นจะเห็นคุณแบบนี้", preview: "นี่คือตัวอย่าง คุณยังไม่มียศ",
  yourName: "ชื่อของคุณ",
  tradition: "ธรรมเนียม",
  field: "พื้นตรา",
  charge: "รูปสัญลักษณ์",
  colours: "สี",
  colour: (i: number) => ["พื้นตรา", "ลวดลาย", "รูปสัญลักษณ์"][i],
  ladder: "เลือกยศ",
  matched: "แต่ละขั้นเทียบกันตามลำดับในแต่ละธรรมเนียม ราคาเท่ากันทุกที่",
  tide: (v: number) => `${n(v)} TIDE`,
  toRise: (v: number) => `เลื่อนขั้นด้วย ${n(v)} TIDE`,
  yours: "ยศของคุณ",
  passed: "ต่ำกว่ายศของคุณ",
  onePerDistrict: "เขตละหนึ่งคน",
  duchyTaken: "เขตของคุณมีดยุกแล้ว",
  buy: "รับยศนี้",
  ask: (title: string) => `รับยศ${title}ไหม`,
  askText: (cost: number, left: number) => `คุณจ่าย ${n(cost)} TIDE และเหลือ ${n(left)} โดย TIDE จะไม่คืน ส่วนตราและธรรมเนียมเปลี่ยนฟรีได้ทุกเมื่อ`,
  cancel: "ไว้ก่อน",
  short: (v: number) => `คุณต้องมีอีก ${n(v)} TIDE`,
  save: "บันทึกตรา",
  saved: "บันทึกตราของคุณแล้ว",
  welcome: (title: string) => `ตอนนี้คุณมียศ${title}แล้ว`,
  signIn: "เข้าสู่ระบบเพื่อรับยศ",
  roll: "ทำเนียบผู้มียศ",
  empty: "ยังไม่มีใครมียศ ชื่อแรกที่นี่อาจเป็นของคุณ",
  traditions: { europe: "ยุโรป", china: "จีน", japan: "ญี่ปุ่น", vietnam: "เวียดนาม", india: "อินเดีย", ottoman: "ออตโตมัน", arab: "อาหรับ", java: "ชวา", ethiopia: "เอธิโอเปีย" } as Record<Tradition, string>,
  /** The European names, for a man and for a woman. */
  ranks: { knight: ["อัศวิน", "เดม"], baronet: ["บารอเนต", "บารอเนเตส"], baron: ["บารอน", "บารอเนส"], viscount: ["ไวเคานต์", "ไวเคาน์เตส"], count: ["เคานต์", "เคาน์เตส"], marquis: ["มาร์ควิส", "มาร์ชิโอเนส"], duke: ["ดยุก", "ดัชเชส"] } as Record<Rank, [string, string]>,
  retry: "ลองอีกครั้ง",
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง", name: "เลือกชื่อพลเมืองของคุณในโปรไฟล์ก่อน", rank: "ตอนนี้รับยศนี้ไม่ได้", price: "ราคาเปลี่ยนแล้ว ดูอีกครั้ง",
    insufficient: "TIDE อิสระไม่พอ", district: "เลือกเขตบ้านเกิดของคุณก่อน", taken: "เขตนี้มีดยุกแล้ว", arms: "บันทึกตรานี้ไม่ได้",
    action: "ทำไม่สำเร็จ กรุณาลองอีกครั้ง", network: "ไม่มีการเชื่อมต่อ กรุณาลองอีกครั้ง",
  } as Record<TitleError, string>,
};
