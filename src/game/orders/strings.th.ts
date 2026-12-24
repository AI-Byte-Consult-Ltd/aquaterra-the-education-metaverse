import type { OrderError } from "./api";
import type { OrderStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const th: OrderStrings = {
  n,
  tide,
  title: "คำสั่งซื้อของเมือง",
  short: "คำสั่งซื้อ",
  backToWorld: "กลับสู่โลก",
  intro:
    "ทุกวัน NICS AI ดูว่าเมืองต้องการอะไรแล้วประกาศคำสั่งซื้อ: พืชผลสำหรับงานเลี้ยง อิฐสำหรับสะพาน ปลาสำหรับตลาดท่าเรือ ส่งจากคลังเก็บของคุณแล้วเมืองจ่ายมากกว่ากองทุนสำรอง คำสั่งซื้อสิ้นสุดตอนเที่ยงคืน UTC ไม่ว่าจะครบหรือไม่",
  nics: "NICS AI นักวางผังเมือง",
  today: "คำสั่งซื้อวันนี้",
  none: "วันนี้ไม่มีคำสั่งซื้อ",
  endsIn: (h: number, m: number) => `คำสั่งซื้อใหม่ในอีก ${h} ชม. ${m} นาที`,
  projects: {
    feast: "งานเลี้ยงของผู้ก่อตั้ง", canteen: "โรงอาหารของโรงเรียน", foodbank: "ธนาคารอาหารของเมือง", festival: "เทศกาลเก็บเกี่ยว",
    fishmarket: "ตลาดปลาที่ท่าเรือ", harbourfeast: "งานเลี้ยงที่ท่าเรือ",
    bridge: "สะพานใหม่", school: "โรงเรียนใหม่", harbour: "งานก่อสร้างท่าเรือ", clinic: "คลินิกใหม่", library: "ห้องสมุดของเมือง", seawall: "กำแพงกันคลื่น",
    foundry: "โรงหล่อของเมือง", roads: "การซ่อมถนน", station: "สถานีใหม่", workshop: "เวิร์กช็อปของเมือง",
  } as Record<string, string>,
  need: (q: number, good: string, project: string) => `${good} ${n(q)} สำหรับ${project}`,
  pays: (r: number, p: number, pct: number) => `จ่ายหน่วยละ ${n(r)} TIDE (กองทุนสำรอง ${n(p)}, +${pct - 100}%)`,
  progress: (d: number, q: number, s: number) => `ส่งแล้ว ${n(d)} จาก ${n(q)} · ผู้ส่ง ${n(s)} คน`,
  filled: "ครบแล้ว ขอบคุณ!",
  youHave: (h: number) => `คุณมี ${n(h)}`,
  deliver: (u: number, t: number) => `ส่ง ${n(u)} รับ ${tide(t)}`,
  howToGet: "ปลูกในฟาร์ม ผลิตในอุตสาหกรรม หรือซื้อในตลาด",
  signIn: "เข้าสู่ระบบเพื่อส่งของให้เมือง",
  rules: (share: number, cap: number, tax: number) =>
    `หนึ่งคนส่งได้ไม่เกิน ${share}% ของคำสั่งซื้อ และได้จากคำสั่งซื้อไม่เกินวันละ ${tide(cap)} เงินมาจากกองทุนสำรอง AquaTerra ภาษีเงินได้ ${tax}% เข้าคลังของรัฐ เมืองนำสินค้าที่ส่งไปใช้`,
  earned: (v: number, cap: number) => `วันนี้ได้จากคำสั่งซื้อ: ${tide(v)} จาก ${tide(cap)}`,
  past: "วันที่ผ่านมา",
  pastRow: (o: number, f: number, u: number, t: number) => `ครบ ${f} จาก ${o} คำสั่งซื้อ · ${n(u)} หน่วย · จ่าย ${tide(t)}`,
  workforce: "แรงงาน",
  workforceIntro: (base: number) =>
    `บ้านของคุณมีผู้อยู่อาศัย NPC ซึ่งทำงานในบริษัทและฟาร์มของคุณ หากมีคนพอ ทุกอย่างทำงานเต็มความเร็ว หากไม่มีใครเลยจะทำงานที่ ${base}%`,
  people: "คนในบ้านของคุณ",
  jobs: "งานในบริษัทและฟาร์มของคุณ",
  output: "กำลังผลิต",
  outputNote: (pct: number, people: number, jobs: number) =>
    jobs === 0 ? "ยังไม่มีงาน: ตั้งบริษัทหรือปลูกแปลง" : people >= jobs ? `คนงานครบ: ความเร็ว ${pct}%` : `ขาดคนงาน ${n(jobs - people)} คน: ความเร็ว ${pct}% สร้างบ้านเพื่อเติบโต`,
  homes: "บ้าน",
  noHomes: "ยังไม่มีบ้าน บ้านเดี่ยวมีคนอยู่ได้ ตึกระฟ้าอยู่ได้มากกว่ามาก",
  homeKind: (k: string, level: number) => (k === "tower" ? `ตึกระฟ้า ${[0, 10, 30, 60][level] ?? 0} ชั้น` : k === "starter" ? "บ้านเริ่มต้น" : "บ้านเดี่ยว"),
  peopleN: (v: number) => `${n(v)} คน`,
  homeTable: (h: { starter: number; cottage: number; tower1: number; tower2: number; tower3: number }) =>
    `บ้านเริ่มต้นอยู่ได้ ${h.starter} คน บ้านเดี่ยว ${h.cottage} คน ตึกระฟ้า ${h.tower1} / ${h.tower2} / ${h.tower3} คน (10 / 30 / 60 ชั้น)`,
  jobTable: "งานต่อบริษัท",
  farmJobs: "แปลงเพาะปลูก", seaJobs: "ฟาร์มทะเล",
  city: (p: number, j: number) => `ทั้งเมือง: ผู้อยู่อาศัย NPC ${n(p)} คน งาน ${n(j)} ตำแหน่ง`,
  delivered: (u: number, t: number) => `ส่งแล้ว ${n(u)}: ${tide(t)} ก่อนหักภาษี`,
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "ไม่พบคำสั่งซื้อ",
    expired: "คำสั่งซื้อนี้สิ้นสุดแล้ว",
    filled: "คำสั่งซื้อนี้ครบแล้ว",
    share: "คุณส่งครบส่วนของคุณแล้ว เหลือไว้ให้ผู้อยู่อาศัยคนอื่นบ้าง",
    cap: "คุณถึงขีดจำกัดคำสั่งซื้อของเมืองวันนี้แล้ว",
    nothing: "ในคลังเก็บของคุณไม่มีสิ่งนี้",
    units: "จำนวนหน่วยไม่ถูกต้อง",
    too_little: "น้อยเกินไปที่จะจ่าย",
    action: "เกิดข้อผิดพลาด",
    network: "เชื่อมต่อกับสำนักงานเมืองไม่ได้ ลองอีกครั้ง",
  } satisfies Record<OrderError, string>,
};
