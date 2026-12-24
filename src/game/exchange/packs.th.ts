import type { StoreError } from "./storeBilling";
import type { PackStrings } from "./packs";

const n = (v: number) => v.toLocaleString("en");
const used = (store: string, web: string) => ({ store: (e: StoreError) => (e === "starter_used" ? store : null), web });

export const th: PackStrings = {
  offerTitle: "สร้างบ้านบนที่ดินของคุณ",
  offerText: (t) => `แพ็กเริ่มต้นให้บ้านสำหรับที่ดินของคุณและ ${n(t)} TIDE สำหรับก้าวต่อไป คนละหนึ่งแพ็ก`,
  home: "+ บ้านสำหรับที่ดินของคุณ",
  once: "คนละหนึ่งแพ็ก",
  homeReady: "บ้านของคุณรออยู่ สร้างบนที่ดินได้เลย จ่ายเงินไว้แล้ว",
  buildHome: "สร้างบ้านของฉัน",
  homeFree: "ฟรี: บ้านจากแพ็กเริ่มต้นของคุณ",
  winterTitle: "แพ็กฤดูหนาว",
  winterItems: "+ ต้นสนหิมะและซุ้มไฟประดับสำหรับที่ดินของคุณ",
  winterUntil: (d) => `คนละหนึ่งแพ็ก · ถึง ${d}`,
  winterReady: "ต้นสนหิมะและซุ้มไฟประดับอยู่ในคลังของคุณแล้ว",
  toDecor: "นำไปวาง",
  winterUsed: used("คุณมีแพ็กฤดูหนาวแล้ว จำกัดคนละหนึ่งแพ็ก Google จะคืนเงินรายการนี้ภายใน 3 วัน", "คุณมีแพ็กฤดูหนาวแล้ว"),
};
