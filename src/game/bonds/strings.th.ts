import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`;
};

export const th: BondStrings = {
  n,
  span,
  title: "สำนักงานและพันธบัตร",
  short: "สำนักงานและพันธบัตร",
  intro:
    "สนับสนุนเขตที่คุณเชื่อมั่น ให้เขตกู้ TIDE ผ่านพันธบัตรแล้วรับคืนพร้อมดอกเบี้ย หรือเปิดสำนักงานที่นั่นแล้วมีรายได้ทุกวันจากชีวิตของเขต ยิ่งสำนักงานของคุณครอบคลุมหลายเขต เครือข่ายก็ยิ่งแข็งแกร่ง",
  tabs: { bonds: "พันธบัตรเขต", offices: "สำนักงาน" } as Record<string, string>,
  total: (v: number) => `สนับสนุนเขตต่าง ๆ อยู่ ${n(v)} TIDE`,
  bondsIntro: (unit: number, max: number) =>
    `พันธบัตรซื้อเป็นจำนวนเท่าของ ${n(unit)} TIDE ถือได้ไม่เกิน ${n(max)} TIDE ในเวลาเดียวกัน เงินเข้ากองทุนสำรองและใช้สร้างเขต เมื่อครบกำหนดคุณได้คืนพร้อมดอกเบี้ย ไถ่ถอนก่อนกำหนดไม่ได้`,
  district: "เขต",
  amount: "จำนวน, TIDE",
  term: "ระยะเวลา",
  termOpt: (d: number, r: number) => `${d} วัน · ${r}%`,
  coupon: (v: number) => `ดอกเบี้ย ${n(v)} TIDE`,
  buy: "ซื้อพันธบัตร",
  mine: "พันธบัตรของคุณ",
  outstanding: (v: number, max: number) => `อยู่ในพันธบัตร ${n(v)} / ${n(max)} TIDE`,
  matures: (s: string) => `ครบกำหนดใน ${s}`,
  matured: "ครบกำหนดแล้ว",
  repaid: "จ่ายคืนแล้ว",
  redeem: "ไถ่ถอนที่ครบกำหนด",
  coupons: (v: number) => `ดอกเบี้ยที่ได้รับ: ${n(v)} TIDE`,
  backed: "เขตที่ได้รับการสนับสนุนมากที่สุด",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `สำนักงานราคา ${n(price)} TIDE เขตละหนึ่งแห่งต่อคน แต่ละเขตมี ${seats} ที่ ได้วันละ ${n(base)} TIDE บวกส่วนแบ่ง ${pct}% ต่อวันของพันธบัตรในเขตนั้น (ไม่เกินวันละ ${n(max)}) ทุกเขตที่เพิ่มในเครือข่ายเพิ่มรายได้ให้ทุกสำนักงาน +${net}% (ไม่เกิน +${netMax}%) รายได้รอคุณได้ไม่เกิน ${cap} วัน`,
  myOffices: "สำนักงานของคุณ",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/วัน`,
  pending: (v: number) => `พร้อมรับ ${n(v)}`,
  earned: (v: number) => `รายได้จากสำนักงาน: ${n(v)} TIDE`,
  collect: "รับ",
  seats: (k: number, max: number) => `${k}/${max} ที่`,
  open: (p: number) => `เปิดสำนักงาน · ${n(p)}`,
  yours: "สำนักงานของคุณ",
  full: "เต็ม",
  signIn: "เข้าสู่ระบบเพื่อลงทุน",
  toast: {
    bought: "ซื้อพันธบัตรแล้ว เขตนี้ขอบคุณคุณ",
    redeemed: (k: number, v: number) => `จ่ายคืนพันธบัตร ${k} ฉบับ: ${n(v)} TIDE`,
    opened: "เปิดสำนักงานแล้ว ยินดีต้อนรับสู่เขต!",
    collected: (v: number) => `รับแล้ว ${n(v)} TIDE`,
  },
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "ไม่พบ",
    term: "เลือก 7, 14 หรือ 28 วัน",
    units: "ใช้จำนวนเท่าของ 100 TIDE",
    limit: "เกินกว่าที่คุณถือพันธบัตรได้",
    insufficient: "TIDE อิสระไม่พอ",
    not_ready: "ยังไม่มีอะไรพร้อม",
    owned: "คุณมีสำนักงานที่นั่นอยู่แล้ว",
    full: "ที่ในเขตนั้นเต็มหมดแล้ว",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<BondError, string>,
};
