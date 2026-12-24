import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} ชม. ${m} นาที` : `${m} นาที`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("th", { hour: "2-digit", minute: "2-digit" });

export const th: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "คาราวานดวงดาว",
  short: "คาราวาน",
  merchant: "Zahir al-Najm",
  epithet: "พ่อค้าแห่งดวงดาวอำพัน",
  intro:
    "พ่อค้า Zahir al-Najm จากโลกที่อยู่พ้นดวงดาว นำคาราวานผ่านประตูดวงดาววันละไม่กี่ครั้ง เขารับซื้อผลผลิต ของจากฟาร์มทะเล ทรัพยากร วัสดุ และสินค้า Orbit และจ่ายดีสำหรับสิ่งที่โลกของเขาต้องการ เขาขายสินค้าหายากจากคลังของเขาที่คุณอาจหาไม่ได้ในตลาดเมือง เขาอยู่เพียงไม่นาน",
  here: (leaves: number) => `Zahir อยู่ที่ First Light City · จะออกเดินทางในอีก ${span(leaves)}`,
  away: (next: number, at: number) => `คาราวานอยู่พ้นดวงดาว · มาถึงครั้งหน้าในอีก ${span(next)} (${clock(at)})`,
  banner: (leaves: number) => `คาราวานดวงดาวอยู่ในเมือง · เหลือ ${span(leaves)}`,
  bannerSoon: (next: number) => `คาราวานดวงดาวจะมาถึงในอีก ${span(next)}`,
  visit: "ไปหาคาราวาน",
  showOnMap: "แสดงบนแผนที่",
  schedule: "เวลามาถึงวันนี้ ตามเวลาของคุณ",
  stays: (m: number) => `เขาอยู่ครั้งละ ${m} นาที`,
  greeting: [
    "ขอให้ผลผลิตของท่านอุดมสมบูรณ์ สหาย อูฐของข้าข้ามมาเจ็ดฟากฟ้าเพื่อสินค้าอย่างของท่าน",
    "อา พ่อค้าแห่ง First Light! ให้ข้าดูคลังของท่าน แล้วข้าจะให้ท่านดูราคาของดวงดาว",
    "ในโลกของข้า ข้าวสาลีของท่านคือทองคำ เหล็กกล้าของท่านคือบทเพลง มาเถิด มาค้าขายกัน",
  ],
  farewell: "ข้าเก็บตะเกียงแล้ว จนกว่าดวงดาวจะเวียนมาอีกครั้ง",
  buys: "เขารับซื้อ",
  buysHint: "สินค้าที่โลกของเขาต้องการที่สุดได้ราคาสูงกว่า เขาจ่ายจากกองทุนสำรอง AquaTerra",
  sells: "เขาขาย",
  sellsHint: "สินค้าหายากจากคลังของเขา มีจนกว่าจะหมด",
  wanted: "ต้องการมาก",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% เทียบกับกองทุนสำรอง` : `${pct}% เทียบกับกองทุนสำรอง`),
  youHave: (u: number) => `คุณมี ${n(u)}`,
  wantsLeft: (u: number) => `รับซื้ออีก ${n(u)}`,
  stockLeft: (u: number) => `ในคลังของเขามี ${n(u)}`,
  soldOut: "ขายหมดแล้ว",
  full: "เขามีพอแล้ว",
  sell: "ขาย",
  buy: "ซื้อ",
  all: "ทั้งหมด",
  purse: (got: number, cap: number) => `รอบนี้เขายังจ่ายให้คุณได้อีก ${tide(Math.max(0, cap - got))} (จาก ${tide(cap)})`,
  purseCap: (u: number) => `ด้วยเงินที่เหลือในถุงรอบนี้ เขารับซื้อได้ไม่เกิน ${n(u)}`,
  taxNote: (pct: number) => `ภาษี ${pct}% จากการขายให้เขาทุกครั้ง และอากรนำเข้า ${pct}% จากการซื้อทุกครั้ง เข้าคลังของรัฐ`,
  free: (v: number) => `Tide อิสระ: ${tide(v)}`,
  signIn: "เข้าสู่ระบบเพื่อค้าขายกับพ่อค้า",
  storehouse: "คลังเก็บของคุณ",
  emptyStore: "คลังเก็บของคุณว่างเปล่า เก็บเกี่ยวแปลงหรือเปิดบริษัทก่อน",
  deals: "การค้าของคุณกับคาราวาน",
  noDeals: "ยังไม่มีการค้า",
  dealSell: (q: number, g: string, net: number) => `ขาย ${g} ${n(q)} · ได้ ${tide(net)}`,
  dealBuy: (q: number, g: string, cost: number) => `ซื้อ ${g} ${n(q)} · จ่าย ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `ขาย ${g} ${n(q)} ได้ ${tide(net)} (ภาษี ${tide(tax)} เข้าคลังของรัฐ)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `ซื้อ ${g} ${n(q)} ในราคา ${tide(cost)} + อากรนำเข้า ${tide(tax)}`,
  traders: (k: number) => `รอบนี้มีผู้อยู่อาศัยค้าขายกับเขาแล้ว ${n(k)} คน`,
  farm: "ฟาร์มและตลาด",
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    away: "คาราวานไปแล้ว กลับมาใหม่เมื่อมาถึงครั้งหน้า",
    good: "เขาไม่ค้าขายสิ่งนี้",
    units: "ตรวจสอบจำนวนหน่วย",
    nothing: "ในคลังเก็บของคุณมีไม่พอ",
    demand: "รอบนี้เขาซื้อสินค้านี้ครบแล้ว",
    purse: "รอบนี้เขาจ่ายให้คุณเต็มที่แล้ว",
    too_little: "น้อยเกินไป มูลค่าไม่ถึง 1 TIDE",
    not_sold: "รอบนี้เขาไม่ขายสินค้านี้",
    stock: "ขายหมดแล้ว",
    insufficient: "Tide อิสระไม่พอ (Tide ต้อนรับใช้ซื้อที่ดินเท่านั้น)",
    action: "เกิดข้อผิดพลาด",
    network: "เชื่อมต่อกับคาราวานไม่ได้ ลองอีกครั้ง",
  } satisfies Record<CaravanError, string>,
};
