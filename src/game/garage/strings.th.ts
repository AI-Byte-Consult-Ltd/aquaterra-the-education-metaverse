import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`;
};

export const th: GarageStrings = {
  n,
  span,
  title: "โรงรถและเส้นทาง",
  short: "โรงรถและเส้นทาง",
  intro:
    "ล้อ ใบเรือ และปีกของคุณเอง ขนสินค้าจากคลังเก็บไปขายในเขตอื่นโดยได้ราคาเพิ่มตามระยะทาง หรือลงแข่งวันนี้เพื่อชิงกองรางวัล",
  tabs: { garage: "โรงรถ", routes: "เส้นทางการค้า", race: "การแข่ง" } as Record<string, string>,
  vehicle: { scooter: "สกูตเตอร์", car: "รถสปอร์ต", truck: "รถบรรทุก", yacht: "เรือยอชต์", jet: "เครื่องบินเจ็ตส่วนตัว", sleigh: "รถเลื่อนหิมะ" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v: number) => `${n(v)} ช่อง/ชม.`,
  hold: (v: number) => `บรรทุกได้ ${n(v)} หน่วย`,
  noRace: "แข่งไม่ได้",
  buy: (p: number) => `ซื้อ · ${n(p)} TIDE`,
  owned: "อยู่ในโรงรถของคุณ",
  routesIntro: (base: number, per: number, max: number, wanted: number) =>
    `ขนสินค้าจากคลังเก็บ ขับจากที่ที่คุณอยู่ไปยังเขตอื่น ขายที่นั่นได้ราคากองทุนสำรอง +${base}% บวก 1% ทุก ${per} ช่อง (ไม่เกิน +${max}%) และ +${wanted}% สำหรับสินค้าที่เขตนั้นต้องการวันนี้`,
  from: (d: string) => `จาก ${d}`,
  needVehicle: "ซื้อยานพาหนะในโรงรถก่อน",
  emptyStore: "คลังเก็บของคุณว่างเปล่า เก็บเกี่ยวฟาร์มหรือนำของที่จับได้จากทะเลมาก่อน",
  pickVehicle: "ยานพาหนะ",
  pickGood: "สินค้า",
  pickUnits: "หน่วย",
  pickTo: "ปลายทาง",
  wanted: "ต้องการวันนี้",
  premium: (p: number) => `+${p}%`,
  estimate: (v: number, h: number) => `≈ ${v.toFixed(2)} TIDE เมื่อถึง · ${h.toFixed(1)} ชม.`,
  go: "ส่ง",
  runs: "กำลังเดินทาง",
  arrives: (s: string) => `ถึงในอีก ${s}`,
  arrived: "ถึงแล้ว",
  sold: (v: number) => `ขายได้ ${n(v)} TIDE`,
  unload: "ขนลงและขาย",
  today: (k: number, max: number) => `วันนี้ ${k}/${max} เที่ยว`,
  earned: (v: number) => `รายได้จากเส้นทาง: ${n(v)} TIDE`,
  raceIntro: (fee: number, bonus: number) =>
    `แข่งวันละหนึ่งครั้ง ส่งยานพาหนะลงแข่งคันหนึ่งในราคา ${n(fee)} TIDE การแข่งเริ่มเมื่อสิ้นวัน (UTC) ความเร็วมีผล โชคก็มีผล รางวัล: 60% / 25% / 15% ของกองรางวัล และกองทุนสำรองเพิ่มให้ผู้ชนะอีก ${n(bonus)} TIDE`,
  pool: (v: number) => `กองรางวัล: ${n(v)} TIDE`,
  startsIn: (s: string) => `แข่งในอีก ${s}`,
  enter: (k: string) => `ลงแข่งด้วย${k}`,
  entered: (k: string) => `คุณแข่งด้วย${k}`,
  runners: "ที่เส้นสตาร์ต",
  noRunners: "ยังไม่มีใครลงแข่ง มาเป็นคนแรกกัน",
  last: (d: string) => `การแข่งล่าสุด · ${d}`,
  won: (v: number) => `ได้จากการแข่ง: ${n(v)} TIDE`,
  signIn: "เข้าสู่ระบบเพื่อขับ",
  toast: {
    bought: "ยานพาหนะอยู่ในโรงรถแล้ว",
    started: (h: number) => `ออกเดินทางแล้ว · ${h.toFixed(1)} ชม.`,
    delivered: (k: number, v: number) => `ขายแล้ว ${k} เที่ยว ได้ ${n(v)} TIDE`,
    entered: "คุณอยู่ที่เส้นสตาร์ตแล้ว โชคดี!",
  },
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "ไม่พบ",
    owned: "คุณมีสิ่งนี้แล้ว",
    insufficient: "TIDE อิสระไม่พอ",
    no_vehicle: "คุณต้องมียานพาหนะนั้นก่อน",
    busy: "ยานพาหนะนั้นกำลังเดินทาง",
    limit: "วันนี้ไม่มีเที่ยวเหลือแล้ว",
    units: "กี่หน่วย",
    hold: "บรรทุกไม่พอ",
    nothing: "สินค้าในคลังเก็บของคุณไม่พอ",
    not_ready: "ยังไม่มีอะไรมาถึง",
    no_race: "เครื่องบินเจ็ตแข่งไม่ได้",
    entered: "คุณลงแข่งวันนี้แล้ว",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<GarageError, string>,
};
