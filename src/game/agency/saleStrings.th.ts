import type { SaleStrings } from "./saleStrings";

const n = (v: number) => v.toLocaleString("en");

export const th: SaleStrings = {
  sign: "ขาย",
  forSale: "ประกาศขาย",
  sell: "ขายที่ดินแปลงนี้",
  hint: "ป้ายพร้อมราคาของคุณจะตั้งอยู่บนที่ดิน ที่ดินยังเป็นของคุณจนกว่าจะมีคนซื้อ",
  withDecor: (v: number) => `ขายพร้อมของตกแต่ง (${n(v)})`,
  decorOut: "ถ้าไม่เลือก ของตกแต่งจะกลับไปที่คลังของคุณ",
  decorIn: (v: number) => `พร้อมของตกแต่ง: ${n(v)}`,
  house: "บ้านขายพร้อมที่ดิน",
  duty: (v: number) => `รวมค่าธรรมเนียมซื้อขาย ${n(v)} TIDE`,
  short: (v: number) => `คุณต้องมี TIDE อิสระเพิ่มอีก ${n(v)}`,
  sure: "ซื้อเลยไหม",
  yes: "ใช่ ซื้อเลย",
  no: "ไว้ก่อน",
  /** On the Decor page. */
  residents: "ผู้อยู่อาศัยขาย",
  none: "ตอนนี้ไม่มีใครขายของตกแต่ง",
  sellPiece: "ขาย",
  stay: "Tide ที่ได้จากของตกแต่งจะอยู่ในโลก: ใช้ซื้อทุกอย่างที่โลกขายได้ แต่ส่งต่อหรือถอนไม่ได้",
};
