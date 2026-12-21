import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const ar: StorageStrings = {
  n,
  tab: "المستودع",
  intro: (free: number, fee: number, wh: number) =>
    `مخزنك يحفظ ${n(free)} وحدة مجانًا. فوق ذلك تأخذ المدينة إيجارًا: ${fee} TIDE في اليوم عن كل 1,000 وحدة تتجاوز مساحتك. كل مستودع يضيف ${n(wh)} وحدة. بع أو اشحن أو ابنِ بما لا تحتاجه.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} وحدة`,
  rent: (r: number) => (r > 0 ? `الإيجار الآن: ${n(r)} TIDE في اليوم` : "لا إيجار: كل شيء يتسع"),
  over: (u: number) => `${n(u)} وحدة فوق مساحتك`,
  warehouses: (k: number, max: number) => `المستودعات: ${k} / ${max}`,
  build: (p: number) => `بناء مستودع · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `الإيجار المدفوع حتى الآن: ${n(t)} TIDE${g > 0 ? ` + بضائع بقيمة ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "عندما لا تكفي TIDE الحرة للإيجار، تدفع البضائع من أكبر مخزون لديك الباقي (وتذهب إلى مخزن الدولة).",
  goods: "في مخزنك",
  empty: "مخزنك فارغ.",
  signIn: "سجّل الدخول لترى مخزنك",
  built: "بُني المستودع: مساحة أكبر.",
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    limit: "لديك أكبر عدد مسموح من المستودعات.",
    insufficient: "لا توجد TIDE حرة كافية.",
    action: "لم ينجح ذلك.",
    network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  } as Record<StorageError, string>,
};
