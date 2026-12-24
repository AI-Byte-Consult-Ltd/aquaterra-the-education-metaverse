import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`;
};

export const th: StormStrings = {
  n,
  span,
  title: "เฝ้าระวังพายุ",
  short: "เฝ้าระวังพายุ",
  intro: (days: number) =>
    `ทุก ${days} วันพายุจะพัดมาจากมหาสมุทร ทั้งเมืองเตรียมตัวด้วยกัน: กระสอบทราย กำแพงกันคลื่น ประภาคารส่องแสงเต็มที่ เมื่อพายุผ่านไป กองทุนสำรองจ่ายคืนทุกคนตามที่ให้ และมากกว่านั้นหากเมืองต้านไว้ได้`,
  heading: (name: string) => `พายุ ${name}`,
  heads: (d: string) => `มุ่งหน้าไป ${d}`,
  passesIn: (s: string) => `ผ่านไปในอีก ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} คะแนน`,
  helpers: (k: number) => `ผู้ช่วย ${k} คน`,
  held: "ถึงเป้าหมายแล้ว: เมืองต้านไว้ได้!",
  help: "คุณช่วยได้อย่างไร",
  shift: "ทำงานหนึ่งกะ",
  shiftDone: "วันนี้ทำกะแล้ว กลับมาใหม่พรุ่งนี้",
  shiftNote: "ฟรี วันละครั้ง",
  give: "ส่งสินค้า",
  giveNote: "จากคลังเก็บของคุณ 1 คะแนนต่อทุก 1 TIDE ของราคากองทุนสำรอง สินค้าเข้าสต็อกของรัฐ",
  fund: "กองทุนป้องกัน",
  fundNote: "TIDE เข้าคลังของรัฐ 1 คะแนนต่อ 1 TIDE",
  emptyStore: "คลังเก็บของคุณว่างเปล่า",
  units: "หน่วย",
  amount: "TIDE",
  send: "ส่ง",
  points: (v: number) => `+${n(v)} คะแนน`,
  rewards: "รางวัล",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `สิ่งที่คุณให้จะคืนมาจากกองทุนสำรองตามความคืบหน้าของเมือง (ไม่เกิน 100%)`,
    `การทำกะจ่าย ${n(tide)} TIDE ต่อคะแนนในแบบเดียวกัน`,
    `หากถึงเป้าหมาย: เพิ่มอีก +${n(pct)}% และผู้ช่วยมากที่สุดสามคนได้เพิ่ม ${top.map(n).join(" / ")} TIDE`,
    `สิ่งที่คุณสร้างไม่มีวันเสียหาย หากไม่ถึงเป้าหมายก็แค่ได้รางวัลน้อยลง`,
  ],
  you: (p: number) => `คุณช่วยในพายุนี้: ${n(p)} คะแนน`,
  earned: (v: number) => `ได้จากพายุ: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `พายุล่าสุด ${name}: ${n(p)} คะแนน, #${place}, ${n(tide)} TIDE`,
  top: "ผู้ช่วยมากที่สุด",
  noTop: "ยังไม่มีใครช่วย มาเป็นคนแรกกัน",
  past: "พายุที่ผ่านมา",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "ต้านไว้ได้",
  missedShort: "ต้านได้บางส่วน",
  paid: (v: number) => `จ่าย ${n(v)} TIDE แล้ว`,
  weathered: (k: number) => `พายุที่ผ่านมาได้: ${k}`,
  signIn: "เข้าสู่ระบบเพื่อช่วย",
  toast: { added: (p: number) => `+${n(p)} คะแนนให้เมือง` },
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    not_found: "ไม่พบ",
    insufficient: "TIDE อิสระไม่พอ",
    units: "เท่าไร",
    nothing: "สินค้าในคลังเก็บของคุณไม่พอ",
    shift_done: "วันนี้คุณทำกะไปแล้ว",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "ทำไม่สำเร็จ",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } as Record<StormError, string>,
};
