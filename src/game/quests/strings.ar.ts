import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const ar: QuestsStrings = {
  tide,
  title: "مهام NICS AI",
  short: "المهام",
  backToWorld: "العودة إلى العالم",
  intro:
    "كل يوم عند منتصف الليل بتوقيت UTC، ينظر NICS AI، عقل المدينة، إلى ما حدث في AquaTerra ويكتب مهام جديدة: أماكن يزورها قليلون، وألعاب يلعبها قليلون، وقرارات تنتظر المواطنين. المكافآت تأتي من صندوق NICS AI.",
  signIn: "سجّل الدخول لتأخذ المهام وتجمع المكافآت.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `زُر ${q.districtName}`, how: "سافر إلى هناك بالسيارة أو القطار أو العبّارة أو الطائرة. الوقوف في الحي يُحسب أيضًا." };
      case "play":
        return { title: `العب ${q.title}`, how: `معلم مؤقت من NICS AI في ${q.address}، ${q.districtName}. سافر إلى القطعة والعب مرة واحدة (فوزًا أو خسارة).` };
      case "civic":
        return { title: "أبدِ رأيك", how: `${q.open === 1 ? "مقترح واحد ينتظر" : `${n(q.open)} مقترحات تنتظر`} في الكومنولث. وقّع عريضة أو أدلِ بصوتك اليوم.` };
      case "ride":
        return { title: `اركب ${({ train: "القطار", ferry: "العبّارة", plane: "الطائرة" })[q.mode]}`, how: `قم برحلة واحدة على الأقل اليوم بـ${({ train: "القطار", ferry: "العبّارة", plane: "الطائرة" })[q.mode]}.` };
      case "ask":
        return { title: questionOf(q.topic), how: "محاولة واحدة. الإجابة في صفحة الكومنولث." };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "لا مكافأة اليوم"),
  claim: "اجمع",
  claimed: "جُمعت",
  done: "تم",
  todo: "للإنجاز",
  go: "اذهب",
  rightAnswer: "صحيح!",
  wrongAnswer: "ليس هذه المرة. عد غدًا.",
  paid: (v: number, tax: number) => `+${tide(v - tax)} إلى محفظتك (${tide(tax)} ضريبة دخل لخزينة الدولة)`,
  fundEmpty: "تم! صندوق NICS AI لهذا اليوم نفد، لذا لا تدفع هذه المهمة شيئًا. مهام ومكافآت جديدة غدًا.",
  fund: "صندوق NICS AI",
  fundNote: "يُموَّل كل يوم من حصة NICS AI في رواتب الدولة. يدفع المهام والألعاب المصغرة.",
  potLeft: "المتبقي لليوم",
  people: "المواطنون المكافَؤون اليوم",
  resets: (iso: string) => `مهام جديدة بعد ${hoursTo(iso)}`,
  tax: (p: number) => `المكافآت دخل: ${p}% ضريبة دخل تذهب إلى خزينة الدولة.`,
  why: "لماذا اختار NICS AI هذه",
  journal: "يوميات NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `خُصص ${tide(pot)}، ودُفع ${tide(paid)} لـ ${n(people)} ${people === 1 ? "مواطن" : "مواطنين"}`,
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    quest: "هذه المهمة ليست في قائمة اليوم.",
    not_ready: "لم تُنجز بعد.",
    claimed: "جُمعت بالفعل.",
    answered: "أجبت اليوم بالفعل.",
    choice: "اختر إحدى الإجابات.",
    action: "حدث خطأ ما.",
    network: "مشكلة في الاتصال. تحقق من الإنترنت وحاول مرة أخرى.",
  },
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "كم عدد مواطني AquaTerra؟",
    districts: "كم عدد أحياء الكومنولث؟",
    council: "كم مقعدًا مشغولًا في مجلس النور الأول؟",
    treasury: "كم TIDE في خزينة الدولة؟",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} س ${m} د` : `${m} د`;
};
