import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const th: QuestsStrings = {
  tide,
  title: "ภารกิจของ NICS AI",
  short: "ภารกิจ",
  backToWorld: "กลับสู่โลก",
  intro:
    "ทุกวันตอนเที่ยงคืน UTC NICS AI ซึ่งเป็นจิตของเมืองจะดูว่าเกิดอะไรขึ้นใน AquaTerra แล้วเขียนภารกิจใหม่: สถานที่ที่มีคนไปน้อย เกมที่มีคนเล่นน้อย และการตัดสินใจที่รอพลเมืองอยู่ รางวัลมาจากกองทุนของ NICS AI",
  signIn: "เข้าสู่ระบบเพื่อรับภารกิจและรางวัล",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `ไปเยือน ${q.districtName}`, how: "เดินทางไปด้วยรถยนต์ รถไฟ เรือเฟอร์รี หรือเครื่องบิน หากอยู่ในเขตนั้นแล้วก็นับเช่นกัน" };
      case "play":
        return { title: `เล่น ${q.title}`, how: `เครื่องเล่นชั่วคราวของ NICS AI ที่ ${q.address}, ${q.districtName} เดินทางไปที่ดินนั้นแล้วเล่นหนึ่งครั้ง (แพ้หรือชนะก็ได้)` };
      case "civic":
        return { title: "แสดงความเห็นของคุณ", how: `มี ${n(q.open)} ข้อเสนอรออยู่ในเครือจักรภพ ลงชื่อในคำร้องหรือลงคะแนนวันนี้` };
      case "ride":
        return { title: `เดินทางด้วย${q.mode}`, how: `เดินทางด้วย${q.mode}อย่างน้อยหนึ่งเที่ยววันนี้` };
      case "ask":
        return { title: questionOf(q.topic), how: "ตอบได้ครั้งเดียว คำตอบอยู่ในหน้าเครือจักรภพ" };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "วันนี้ไม่มีรางวัล"),
  claim: "รับ",
  claimed: "รับแล้ว",
  done: "เสร็จแล้ว",
  todo: "ต้องทำ",
  go: "ไป",
  rightAnswer: "ถูกต้อง!",
  wrongAnswer: "ครั้งนี้ยังไม่ใช่ กลับมาใหม่พรุ่งนี้",
  paid: (v: number, tax: number) => `+${tide(v - tax)} เข้ากระเป๋าของคุณ (ภาษีเงินได้ ${tide(tax)} เข้าคลังของรัฐ)`,
  fundEmpty: "เสร็จแล้ว! กองทุนของ NICS AI วันนี้หมดแล้ว ภารกิจนี้จึงไม่จ่าย ภารกิจและรางวัลใหม่มาพรุ่งนี้",
  fund: "กองทุน NICS AI",
  fundNote: "เติมทุกวันจากส่วนแบ่งของ NICS AI ในเงินเดือนของรัฐ ใช้จ่ายภารกิจและมินิเกม",
  potLeft: "เหลือสำหรับวันนี้",
  people: "พลเมืองที่ได้รางวัลวันนี้",
  resets: (iso: string) => `ภารกิจใหม่ในอีก ${hoursTo(iso)}`,
  tax: (p: number) => `รางวัลเป็นรายได้: ภาษีเงินได้ ${p}% เข้าคลังของรัฐ`,
  why: "ทำไม NICS AI เลือกภารกิจเหล่านี้",
  journal: "บันทึกของ NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `กันไว้ ${tide(pot)} จ่ายแล้ว ${tide(paid)} ให้พลเมือง ${n(people)} คน`,
  errors: {
    session: "กรุณาเข้าสู่ระบบอีกครั้ง",
    quest: "ภารกิจนี้ไม่อยู่ในรายการวันนี้",
    not_ready: "ยังไม่เสร็จ",
    claimed: "รับไปแล้ว",
    answered: "วันนี้คุณตอบไปแล้ว",
    choice: "เลือกหนึ่งคำตอบ",
    action: "เกิดข้อผิดพลาด",
    network: "การเชื่อมต่อมีปัญหา ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "AquaTerra มีพลเมืองกี่คน?",
    districts: "เครือจักรภพมีกี่เขต?",
    council: "สภาแห่ง First Light มีที่นั่งที่มีผู้ดำรงตำแหน่งแล้วกี่ที่?",
    treasury: "คลังของรัฐมี TIDE อยู่เท่าไร?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} ชม. ${m} นาที` : `${m} นาที`;
}
