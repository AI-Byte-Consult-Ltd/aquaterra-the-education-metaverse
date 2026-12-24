import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const th: OrbitStrings = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "กลับสู่โลก",
  intro:
    "เหนือ AquaTerra ระบบสุริยะหมุนอยู่ ดาวเคราะห์ ดวงจันทร์ และดาวเคราะห์น้อยมีสิทธิ์ขุดเหมือง 10,000 สิทธิ์: Milky Way Marvels พาสิทธิ์ของคุณกลับบ้านผ่านท่าเรือมรดกแล้วขุดทรัพยากรทุกวัน กองทุนสำรอง AquaTerra รับซื้อสิ่งที่คุณขุดเป็น Tide",
  stats: (total: number, owned: number, miners: number) => `${n(total)} สิทธิ์ · กลับบ้านแล้ว ${n(owned)} · นักขุด ${n(miners)} คน`,
  notLoaded: "แผนที่ท้องฟ้ายังวาดจากข้อมูล NFT อยู่ กลับมาใหม่ในอีกไม่กี่นาที",
  tapHint: "แตะดาวเคราะห์เพื่อดูดวงจันทร์และสิทธิ์ของมัน",
  sun: "ดวงอาทิตย์",
  belt: "แถบดาวเคราะห์น้อย",
  outer: "ระบบสุริยะชั้นนอก",
  bodies: (k: number) => `วัตถุท้องฟ้า ${n(k)} ดวง`,
  claims: (k: number) => `${n(k)} สิทธิ์`,
  home: (k: number) => `กลับบ้านแล้ว ${n(k)}`,
  rarity: (r: number) => ["", "ธรรมดา", "ไม่ธรรมดา", "หายาก", "มหากาพย์", "ตำนาน", "เทพนิยาย"][r] ?? "",
  free: "ยังอยู่บนเชน",
  yours: "ของคุณ",
  resources: "ทรัพยากร",
  perUnit: (p: number) => `หน่วยละ ${p} TIDE`,
  bring: "พาสิทธิ์กลับบ้าน",
  bringNote: "มี NFT ของ Milky Way Marvels ไหม เชื่อมกระเป๋าในท่าเรือมรดกแล้วแลก: มันจะกลายเป็นสิทธิ์เดียวกันที่นี่",
  mine: "สิทธิ์ของฉัน",
  mineAll: "ขุดทุกสิทธิ์",
  minedToday: "วันนี้ขุดแล้ว",
  perDay: (u: number, res: string) => `${res} ${n(u)} ต่อวัน`,
  noClaims: "คุณยังไม่มีสิทธิ์",
  hold: "คลังของฉัน",
  holdEmpty: "คลังว่างเปล่า ขุดสิทธิ์ของคุณเพื่อเติมคลัง",
  sell: "ขาย",
  worth: (v: number) => `มูลค่า ${tide(v)}`,
  mined: (k: number) => `ขุดแล้ว ${n(k)} สิทธิ์ ทรัพยากรอยู่ในคลังของคุณ`,
  sold: (units: number, res: string, t: number, tax: number) => `ขาย${res} ${n(units)} ได้ ${tide(t)} ภาษีเงินได้ ${tax}% เข้าคลังของรัฐ`,
  resets: (iso: string) => `ขุดครั้งต่อไปในอีก ${hoursTo(iso)}`,
  history: "กิจกรรมล่าสุด",
  logMine: (u: number, res: string) => `ขุด${res} ${n(u)}`,
  logSell: (u: number, res: string, t: number) => `ขาย${res} ${n(u)} ได้ ${tide(t)}`,
  signIn: "เข้าสู่ระบบเพื่อดูและขุดสิทธิ์ของคุณ",
  soon: "ต่อไป: การสำรวจจาก Skyport",
  close: "ปิด",
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "วัตถุท้องฟ้านี้ไม่อยู่ในแผนที่",
    mined_today: "วันนี้ขุดครบทุกสิทธิ์แล้ว กลับมาใหม่พรุ่งนี้",
    no_claims: "คุณยังไม่มีสิทธิ์ พากลับบ้านได้ผ่านท่าเรือมรดก",
    nothing: "ในคลังของคุณไม่มีทรัพยากรนี้",
    units: "คุณมีไม่ถึงจำนวนนั้น",
    too_little: "น้อยเกินไปที่จะขาย: มูลค่าไม่ถึง 1 TIDE",
    action: "เกิดข้อผิดพลาด",
    network: "การเชื่อมต่อมีปัญหา ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} ชม. ${m} นาที` : `${m} นาที`;
}
