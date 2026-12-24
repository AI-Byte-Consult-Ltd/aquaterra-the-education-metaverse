import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const th: MarketStrings = {
  title: "ตลาดเมือง",
  backToWorld: "กลับสู่โลก",
  intro:
    "สินค้าทุกอย่างของ AquaTerra ในที่เดียว: ผลผลิต อาหารทะเล ทรัพยากร วัสดุก่อสร้าง และสินค้าฝีมือ ผู้อยู่อาศัยตั้งราคาเอง ส่วนราคากองทุนสำรองคือราคาขั้นต่ำที่เมืองจ่ายเสมอ",
  stats: (goods: number, live: number, traded: number) => `สินค้า ${n(goods)} ชนิด · มีคำสั่งเปิดอยู่ ${n(live)} ชนิด · ซื้อขายแล้ว ${n(traded)} หน่วยใน 24 ชม.`,
  all: "ทั้งหมด",
  search: "ค้นหาสินค้า",
  nothing: "ไม่พบสิ่งที่ตรงกัน",
  reserve: "กองทุนสำรอง",
  bid: "รับซื้อที่",
  ask: "ขายที่",
  last: "ล่าสุด",
  noOffers: "ยังไม่มีข้อเสนอ",
  youHave: (u: number) => `คุณมี ${n(u)}`,
  spread: (pct: number) => `ส่วนต่าง ${pct.toFixed(0)}%`,
  pick: "เลือกสินค้าเพื่อดูสมุดคำสั่งและซื้อขาย",
  book: "สมุดคำสั่ง",
  emptyBook: (price: string) => `ยังไม่มีใครซื้อขายสินค้านี้ มาเป็นคนแรกกัน: ข้อเสนอใกล้ราคากองทุนสำรอง (${price} TIDE) ยุติธรรมกับทั้งสองฝ่าย`,
  bestAsk: "ซื้อที่ข้อเสนอดีที่สุด",
  bestBid: "ขายที่ราคารับซื้อดีที่สุด",
  atReserve: "ใช้ราคากองทุนสำรอง",
  receive: (v: number, tax: number) => `คุณได้รับประมาณ ${p2(v)} TIDE หลังหักภาษี ${tax}%`,
  signIn: "เข้าสู่ระบบเพื่อซื้อขาย",
  sellAll: (u: number) => `ทั้งหมด ${n(u)}`,
  more: "ตลาดอื่น ๆ",
  tide: "ตลาด Tide",
  tideNote: "ซื้อหรือขาย TIDE",
  realty: "อสังหาริมทรัพย์",
  realtyNote: "ที่ดินและบ้าน",
  caravan: "คาราวานดวงดาว",
  caravanNote: "สินค้าหายาก",
  farm: "ฟาร์ม",
  farmNote: "ปลูกด้วยตัวเอง",
  heritage: "ท่าเรือมรดก",
  heritageNote: "แลก NFT เก่า",
};
