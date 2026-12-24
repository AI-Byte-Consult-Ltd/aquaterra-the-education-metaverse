import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`;
};

export const th: SeasonStrings = {
  n,
  days,
  title: "ฤดูกาล",
  short: "บัตรฤดูกาล",
  seasonName: (k: string) => `ฤดูกาลแห่ง${({ tides: "กระแสน้ำ", embers: "ถ่านไฟ", bloom: "ดอกไม้บาน", stars: "ดวงดาว", harvest: "การเก็บเกี่ยว", storms: "พายุ", lanterns: "โคมไฟ", frost: "น้ำค้างแข็ง" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s: number) => `ฤดูกาลที่ ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "ทุกฤดูกาลเมืองจะตั้งภารกิจ ทำฟาร์ม จับปลา เดินชายฝั่ง ล่าสมบัติ เดินทาง และก่อสร้าง: ทุกสิ่งที่คุณทำจริงนับหมด รับ XP ไต่ 20 เลเวล แล้วรับรางวัล เมื่อมีบัตรทอง ทุกเลเวลจ่ายมากขึ้นพร้อมวัตถุโบราณ NICS",
  signIn: "เข้าสู่ระบบเพื่อเล่นฤดูกาล",
  endsIn: (s: string) => `สิ้นสุดในอีก ${s}`,
  level: (l: number, max: number) => `เลเวล ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `อีก ${n(x)} XP ถึงเลเวลถัดไป`,
  maxed: "ถึงเลเวลสูงสุดแล้ว",
  checkin: (xp: number) => `เช็กอินรายวัน · +${xp} XP`,
  checkedIn: "วันนี้เช็กอินแล้ว",
  checkins: (c: number) => `เช็กอิน ${c} ครั้งในฤดูกาลนี้`,
  claimAll: (k: number) => `รับ ${k} รางวัล`,
  nothingToClaim: "ไม่มีรางวัลรออยู่",
  gold: "บัตรทอง",
  goldOwned: "บัตรทองเปิดใช้อยู่",
  buyGold: (p: number) => `รับบัตรทอง · ${n(p)} TIDE`,
  goldNote: "TIDE มากขึ้นทุกเลเวลและวัตถุโบราณ NICS ที่เลเวล 10 และ 20 คุ้มทุนเมื่อถึงเลเวลสูงสุด",
  trackFree: "ฟรี",
  trackGold: "ทอง",
  rewardFind: { rare: "ของที่พบหายาก", relic: "วัตถุโบราณ NICS" } as Record<string, string>,
  missionsTitle: "ภารกิจของฤดูกาล",
  missions: {
    harvest: "เก็บเกี่ยวแปลงของคุณ",
    haul: "นำของที่จับได้จากทะเลขึ้นฝั่ง",
    comb: "เดินเลียบชายฝั่ง",
    dig: "ขุดในการล่าสมบัติ",
    travel: "เดินทางรอบโลก",
    plot: "ซื้อที่ดินบนบก",
    reserve: "ขายพืชผลให้กองทุนสำรอง",
    set: "สะสมชุดของพิพิธภัณฑ์ให้ครบ",
    treasure: "ค้นพบสมบัติของ NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "เสร็จแล้ว",
  go: "ไป",
  leadersTitle: "ผู้นำของฤดูกาล",
  noLeaders: "เช็กอินเพื่อเข้าตารางของฤดูกาล",
  checkinToast: (xp: number) => `เช็กอินแล้ว: +${xp} XP`,
  passToast: "บัตรทองเปิดใช้แล้ว ขอให้สนุกกับฤดูกาล!",
  claimToast: (k: number, tide: number) => `รับ ${k} รางวัลแล้ว: +${n(tide)} TIDE`,
  findToast: (k: number) => `และของที่พบ ${k} ชิ้นสำหรับกล่องพิพิธภัณฑ์ของคุณ`,
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    done: "วันนี้คุณเช็กอินแล้ว",
    owned: "คุณมีบัตรทองของฤดูกาลนี้แล้ว",
    insufficient: "TIDE อิสระไม่พอ",
    nothing: "ยังไม่มีรางวัลรออยู่",
    busy: "รอสักครู่แล้วลองอีกครั้ง",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "เกิดข้อผิดพลาด",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } satisfies Record<SeasonError, string>,
};
