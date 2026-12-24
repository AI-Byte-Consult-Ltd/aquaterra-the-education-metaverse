import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} ชม. ${m} นาที` : m ? `${m} นาที ${s % 60} วินาที` : `${s % 60} วินาที`;
};

export const th: HuntStrings = {
  n,
  dur,
  title: "ล่าสมบัติของ NICS",
  short: "ล่าสมบัติ",
  intro:
    "NICS ซ่อนสมบัติไว้บนที่ดินแปลงหนึ่งของเมือง ซื้อตั๋ว เดินทางไปที่เขต แล้วขุด การขุดทุกครั้งบอกว่าคุณใกล้แค่ไหนและชี้ทิศทาง คนแรกที่ขุดพบได้กองรางวัลทั้งหมดและวัตถุโบราณ NICS หายากสำหรับพิพิธภัณฑ์แห่งท้องทะเล",
  signIn: "เข้าสู่ระบบเพื่อร่วมล่า",
  hiddenIn: "สมบัติซ่อนอยู่ใน",
  prize: "รางวัล",
  pool: (pool: number, base: number) => `${n(pool)} จากตั๋ว + ${n(base)} จากกองทุนสำรอง`,
  endsIn: (s: string) => `สิ้นสุดในอีก ${s}`,
  nextIn: (s: string) => `การล่าครั้งหน้าในอีก ${s}`,
  hunters: (h: number, d: number) => `นักล่า ${h} คน · ขุด ${d} ครั้ง`,
  ticket: (price: number, digs: number) => `ซื้อตั๋ว · ${n(price)} TIDE · ขุดได้ ${digs} ครั้ง`,
  tickets: (have: number, max: number) => `ตั๋ว ${have}/${max}`,
  digsLeft: (d: number) => `ขุดได้อีก ${d} ครั้ง`,
  free: (v: number) => `อิสระ ${n(v)} TIDE`,
  youAreIn: (d: string) => `คุณอยู่ใน ${d}`,
  away: (d: string) => `เดินทางไป ${d} เพื่อขุด`,
  goThere: "ไปที่นั่นบนแผนที่",
  tapPlot: "แตะที่ดินบนแผนที่เพื่อเลือกที่ขุด",
  dig: "ขุดที่นี่",
  plotNo: (id: number) => `ที่ดิน #${id}`,
  heat: { found: "สมบัติ!", hot: "ร้อน", warm: "อุ่น", cool: "เย็น", cold: "หนาว" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "เหนือ", ne: "ตะวันออกเฉียงเหนือ", e: "ตะวันออก", se: "ตะวันออกเฉียงใต้", s: "ใต้", sw: "ตะวันตกเฉียงใต้", w: "ตะวันตก", nw: "ตะวันตกเฉียงเหนือ", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: ไปทางทิศ${dir}` : heat),
  foundToast: (prize: number) => `คุณพบสมบัติของ NICS! +${n(prize)} TIDE`,
  relic: (name: string) => `และวัตถุโบราณ NICS: ${name}`,
  ticketToast: "ซื้อตั๋วแล้ว โชคดี!",
  wonBy: (name: string) => `ผู้พบคือ ${name}`,
  notFound: "ครั้งนี้ไม่มีใครพบ กองรางวัลรอการล่าครั้งหน้า",
  legend: "จุดที่คุณขุด",
  others: "จุดที่นักล่าคนอื่นขุด",
  winnersTitle: "ผู้พบสมบัติ",
  noWinners: "ยังไม่มีใครพบสมบัติ มาเป็นคนแรกกัน",
  yourWins: (w: number) => `คุณพบสมบัติแล้ว ${w} ครั้ง`,
  rulesTitle: "วิธีการทำงาน",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `ตั๋วราคา ${n(r.ticket)} TIDE ขุดได้ ${r.digs} ครั้ง ซื้อได้ไม่เกิน ${r.maxTickets} ใบต่อการล่า เงินค่าตั๋วเข้ากองรางวัล`,
    "คุณขุดได้เฉพาะในเขตที่คุณอยู่ เดินทางไปที่นั่นก่อน",
    "ร้อนคือใกล้มาก อุ่นคือใกล้ เย็นคือไกล หนาวคือไกลมาก ลูกศรชี้ไปที่สมบัติ ด้านบนคือทิศเหนือ",
    `ผู้พบได้กองรางวัลบวก ${n(r.base)} TIDE จากกองทุนสำรองและวัตถุโบราณ NICS หายาก การล่าหนึ่งครั้งใช้เวลา ${r.hours} ชั่วโมง หากไม่มีใครพบ กองรางวัลจะยกไปครั้งหน้า`,
  ],
  relics: { prism: "ปริซึม NICS", seed: "เมล็ด NICS" } as Record<string, string>,
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    closed: "การล่าครั้งนี้จบแล้ว ครั้งหน้าเริ่มเร็ว ๆ นี้",
    limit: "คุณมีตั๋วครบจำนวนสูงสุดของการล่านี้แล้ว",
    insufficient: "TIDE อิสระไม่พอ",
    not_found: "เลือกที่ดินบนบกในเขตของการล่า",
    away: "เดินทางไปเขตของการล่าก่อน",
    no_digs: "ขุดครบแล้ว ซื้อตั๋วเพิ่ม",
    dug: "คุณขุดตรงนั้นไปแล้ว",
    busy: "รอสักครู่แล้วลองอีกครั้ง",
    treasury_empty: "ตอนนี้กองทุนสำรองว่างเปล่า",
    action: "เกิดข้อผิดพลาด",
    network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  } satisfies Record<HuntError, string>,
};
