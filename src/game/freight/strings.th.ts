import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`;
};

export const th: FreightStrings = {
  n,
  span,
  title: "การขนส่งสินค้าของเมือง",
  short: "ขนส่ง",
  intro:
    "สินค้าจำนวนมากทั่วโลก ทุกวันเขตต่าง ๆ ประกาศสัญญาขนส่ง: ต้องการสินค้าหนึ่งชนิดและจ่ายสูงกว่าราคากองทุนสำรอง ส่งจากเขตที่คุณมีบริษัทหรือฟาร์ม รถไฟและเรือเฟอร์รีราคาถูกแต่ต้องมีสถานีหรือท่าเรือทั้งสองฝั่ง กิจการที่อยู่ข้างรางและท่าเรือจึงได้เปรียบ",
  tabs: { contracts: "สัญญา", shipments: "การจัดส่ง" } as Record<string, string>,
  mode: { truck: "รถบรรทุก", train: "รถไฟขนสินค้า", ferry: "เรือเฟอร์รีขนสินค้า" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} ช่อง/ชม. · ${rate}% ของมูลค่าต่อ 100 ช่อง · ไม่เกิน ${n(max)} หน่วย`,
  needs: { truck: "ทางถนน ดินแดนเดียวกัน", train: "มีสถานีทั้งสองฝั่ง", ferry: "มีท่าเรือทั้งสองฝั่ง" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `สัญญาใหม่ในอีก ${s}`,
  moved: (u: number) => `สัปดาห์นี้ขนส่งแล้ว ${n(u)} หน่วย`,
  ship: "ส่ง",
  from: "จาก",
  by: "โดย",
  units: "หน่วย",
  noOrigin: "คุณส่งได้จากเขตที่มีบริษัทหรือฟาร์มของคุณ ตั้งขึ้นในหน้าอุตสาหกรรมหรือฟาร์มก่อน",
  noRoute: "ไม่มีเส้นทางจากที่นี่: ไม่มีดินแดน สถานี หรือท่าเรือร่วมกัน",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE เมื่อส่งถึง · ค่าขนส่ง ${n(fee)} TIDE · ${h.toFixed(1)} ชม.`,
  have: (u: number) => `คุณมี ${n(u)}`,
  full: "เต็ม",
  today: (k: number, max: number) => `วันนี้ส่ง ${k}/${max} ครั้ง`,
  hubShare: (p: number) => `${p}% ของค่ารถไฟหรือเรือเฟอร์รีเป็นของเจ้าของสถานีหรือท่าเรือต้นทาง`,
  shipments: "การจัดส่งของคุณ",
  none: "ยังไม่มีการจัดส่ง",
  arrives: (s: string) => `ถึงในอีก ${s}`,
  arrived: "ถึงแล้ว",
  paid: (v: number) => `จ่าย ${n(v)} TIDE แล้ว`,
  unload: "ขนลงและรับเงิน",
  earned: (v: number) => `กำไรจากการขนส่ง: ${n(v)} TIDE`,
  signIn: "เข้าสู่ระบบเพื่อส่งสินค้า",
  toast: {
    sent: (h: number, fee: number) => `กำลังเดินทาง · ${h.toFixed(1)} ชม. · ค่าขนส่ง ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `ส่งถึงแล้ว ${k} เที่ยว · ${n(v)} TIDE`,
  },
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "สัญญานั้นไม่มีแล้ว",
    mode: "เส้นทางนั้นไม่วิ่งระหว่างเขตเหล่านี้",
    origin: "เลือกเขตที่คุณมีบริษัทหรือฟาร์ม",
    limit: "วันนี้ส่งเพิ่มไม่ได้แล้ว",
    units: "กี่หน่วย",
    too_big: "ใหญ่เกินไปสำหรับการขนส่งแบบนี้หนึ่งเที่ยว",
    full: "สัญญาไม่ต้องการมากขนาดนั้น",
    insufficient: "TIDE อิสระไม่พอค่าขนส่ง",
    nothing: "สินค้าในคลังเก็บของคุณไม่พอ",
    not_ready: "ยังไม่มีอะไรมาถึง",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<FreightError, string>,
};
