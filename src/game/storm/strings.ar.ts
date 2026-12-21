import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} ي ${h} س` : h ? `${h} س ${m} د` : `${m} د`;
};

export const ar: StormStrings = {
  n,
  span,
  title: "رصد العواصف",
  short: "رصد العواصف",
  intro: (days: number) =>
    `كل ${days} أيام تهبّ عاصفة من المحيط. تستعد المدينة كلها معًا: أكياس الرمل، والجدران البحرية، والمنارات بكامل ضوئها. وعندما تمرّ، يعيد الاحتياطي للجميع ما قدّموه، وأكثر إن صمدت المدينة.`,
  heading: (name: string) => `العاصفة ${name}`,
  heads: (d: string) => `متجهة نحو ${d}`,
  passesIn: (s: string) => `تمرّ بعد ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} نقطة`,
  helpers: (k: number) => `${k} ${k === 1 ? "مساعد" : "مساعدين"}`,
  held: "تحقق الهدف: المدينة صامدة!",
  help: "كيف يمكنك المساعدة",
  shift: "اعمل نوبة",
  shiftDone: "أنهيت نوبة اليوم. عد غدًا.",
  shiftNote: "مجانًا، مرة واحدة في اليوم.",
  give: "أرسل بضائع",
  giveNote: "من مخزنك. نقطة واحدة عن كل TIDE من سعر الاحتياطي؛ وتذهب البضائع إلى مخزون الدولة.",
  fund: "صندوق الدفاع",
  fundNote: "TIDE إلى خزينة الدولة، نقطة لكل TIDE.",
  emptyStore: "مخزنك فارغ.",
  units: "الوحدات",
  amount: "TIDE",
  send: "إرسال",
  points: (v: number) => `+${n(v)} نقطة`,
  rewards: "المكافآت",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `ما تقدّمه يعود إليك من الاحتياطي، مضروبًا في تقدّم المدينة (حتى 100%).`,
    `النوبات تدفع ${n(tide)} TIDE عن كل نقطة بالطريقة نفسها.`,
    `إن تحقق الهدف: +${n(pct)}% إضافية، ويحصل أكبر ثلاثة مساعدين على ${top.map(n).join(" / ")} TIDE أخرى.`,
    `لا يمكن أن يتضرر شيء مما بنيته. الهدف الفائت يعني فقط مكافآت أصغر.`,
  ],
  you: (p: number) => `مساعدتك في هذه العاصفة: ${n(p)} نقطة`,
  earned: (v: number) => `ربحت من العواصف: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `العاصفة الأخيرة ${name}: ${n(p)} نقطة، المركز ${place}، ${n(tide)} TIDE`,
  top: "أكبر المساعدين",
  noTop: "لم يساعد أحد بعد. كن الأول.",
  past: "العواصف السابقة",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "صمدت",
  missedShort: "صمدت جزئيًا",
  paid: (v: number) => `دُفع ${n(v)} TIDE`,
  weathered: (k: number) => `العواصف التي تجاوزتها: ${k}`,
  signIn: "سجّل الدخول لتساعد",
  toast: { added: (p: number) => `+${n(p)} نقطة للمدينة` },
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "غير موجود.",
    insufficient: "لا توجد TIDE حرة كافية.",
    units: "كم؟",
    nothing: "لا توجد بضائع كافية في مخزنك.",
    shift_done: "عملت نوبة اليوم بالفعل.",
    treasury_empty: "الاحتياطي فارغ الآن.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<StormError, string>,
};
