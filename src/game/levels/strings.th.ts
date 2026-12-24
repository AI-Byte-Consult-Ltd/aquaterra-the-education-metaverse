import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const th: EstateStrings = {
  n,
  title: "อาคารและเลเวล",
  short: "อาคาร",
  intro: (pct: number, max: number) =>
    `ยกระดับอาคารของคุณทีละเลเวล แต่ละเลเวลเพิ่มรายได้ต่อวันของบ้านเดี่ยวหรือตึกระฟ้า +${pct}% สูงสุดเลเวล ${max} เขตที่เติบโตก็ให้ผลตอบแทน: อาคารในเมืองเล็ก เมือง หรือมหานครได้มากขึ้น เติมเขตของคุณด้วยบ้านและบริษัท แล้วทุกคนที่นั่นจะได้ประโยชน์`,
  levelName: ["มาตรฐาน", "ปรับปรุงใหม่", "สะดวกสบาย", "พรีเมียม", "หรูหรา", "สัญลักษณ์แห่งเมือง"],
  districtName: ["ชายแดน", "ชุมชน", "เมืองเล็ก", "เมือง", "มหานคร"],
  kind: { cottage: "บ้านเดี่ยว", tower: "ตึกระฟ้า" } as Record<string, string>,
  floors: (f: number) => `${f} ชั้น`,
  perDay: (v: number) => `${v.toFixed(1)} TIDE ต่อวัน`,
  base: (v: number) => `พื้นฐาน ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE รออยู่`,
  up: (p: number) => `อัปเลเวล · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ วัสดุก่อสร้าง ${n(need)}${have > 0 ? ` (คุณมี ${n(have)})` : ""}${depot && need > have ? ` ที่เหลือจากคลังวัสดุ หน่วยละ ${depot.toFixed(2)} TIDE` : ""}`,
  max: "เลเวลสูงสุด",
  notReady: "ยังก่อสร้างอยู่",
  none: "คุณยังไม่มีอาคารที่สร้างเสร็จ สร้างบ้านเดี่ยวหรือตึกระฟ้าบนที่ดินของคุณก่อน",
  districts: "เขตที่ให้โบนัส",
  noDistricts: "ยังไม่มีเขตใดเป็นเมืองเล็ก บ้านและบริษัททำให้เขตเติบโต",
  bonusTable: (t: number, c: number, m: number) => `เมืองเล็ก +${t}% · เมือง +${c}% · มหานคร +${m}%`,
  score: (s: number) => `คะแนน ${n(s)}`,
  signIn: "เข้าสู่ระบบเพื่อดูอาคารของคุณ",
  toast: { up: (l: string) => `ตอนนี้เป็น${l}แล้ว!` },
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_owner: "นั่นไม่ใช่ที่ดินของคุณ",
    no_building: "ที่นั่นไม่มีอาคาร",
    building: "รอจนกว่าจะสร้างเสร็จ",
    max_level: "เลเวลสูงสุดแล้ว",
    insufficient: "TIDE อิสระไม่พอ",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<EstateError, string>,
};
