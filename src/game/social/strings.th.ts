import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "เมื่อสักครู่" : s < 3600 ? `${Math.floor(s / 60)} นาที` : s < 86400 ? `${Math.floor(s / 3600)} ชม.` : `${Math.floor(s / 86400)} วัน`;
};

export const th: SocialStrings = {
  n,
  ago,
  title: "จัตุรัสเมือง",
  short: "จัตุรัสเมือง",
  intro:
    "พบเพื่อนบ้านของคุณ คุยในแชตของเมืองหรือห้องของเขต ไปเยี่ยมที่ดินและเซ็นสมุดเยี่ยม และกดถูกใจสถานที่ที่คุณรัก",
  tabs: { chat: "แชต", visit: "เยี่ยมและเซ็น", mine: "สมุดเยี่ยมของฉัน" } as Record<string, string>,
  city: "ทั้งเมือง",
  district: (d: string) => d,
  placeholder: "พูดอะไรดี ๆ กัน…",
  send: "ส่ง",
  noMessages: "ยังไม่มีข้อความ เริ่มบทสนทนากันเลย",
  report: "รายงาน",
  reported: "รายงานแล้ว",
  remove: "ลบ",
  chatRules: (max: number) => `ข้อความธรรมดา ไม่เกิน ${max} ตัวอักษร ห้ามใส่ลิงก์ หากถูกรายงานสามครั้งข้อความจะถูกซ่อน`,
  visitIntro: (tide: number, per: number) =>
    `เยี่ยมที่ดินในเขตของคุณแล้วเซ็นสมุดเยี่ยม: เจ้าของได้ ${n(tide)} TIDE จากกองทุนสำรองต่อหนึ่งลายเซ็น เซ็นได้ไม่เกินวันละ ${per} ครั้ง`,
  signsToday: (k: number, max: number) => `วันนี้เซ็น ${k}/${max}`,
  notePh: "ฝากข้อความ",
  sign: "เซ็น",
  signed: "วันนี้เซ็นแล้ว",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `เยี่ยม ${n(k)} ครั้ง`,
  owner: (o: string) => `ของ ${o}`,
  popular: "ที่ดินที่มีคนถูกใจมากที่สุด",
  noPopular: "ยังไม่มีใครกดถูกใจ",
  nothingToVisit: "ยังไม่มีที่ดินของเพื่อนบ้านให้เยี่ยมที่นี่",
  mineIntro: (v: number, l: number) => `ผู้มาเยี่ยม ${n(v)} คน · ถูกใจ ${n(l)} ครั้งบนที่ดินของคุณ`,
  noGuests: "ยังไม่มีใครเซ็นสมุดเยี่ยมของคุณ",
  myPlots: "ที่ดินของคุณ",
  signIn: "เข้าสู่ระบบเพื่อร่วมวง",
  toast: { signed: "เซ็นแล้ว เจ้าของจะเห็น", liked: "ถูกใจแล้ว", unliked: "เลิกถูกใจแล้ว", reported: "ขอบคุณ รายงานแล้ว" },
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "ไม่พบ",
    own: "นั่นเป็นที่ดินของคุณเอง",
    limit: "วันนี้เซ็นเพิ่มไม่ได้แล้ว",
    link: "ไม่อนุญาตให้ใส่ลิงก์",
    empty: "เขียนอะไรสักอย่างก่อน",
    slow: "ช้าลงหน่อย",
    signed: "วันนี้คุณเซ็นไปแล้ว",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<SocialError, string>,
};
