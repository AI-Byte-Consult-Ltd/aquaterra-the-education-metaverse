import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const ar: DeleteStrings = {
  back: "AquaTerra World",
  title: "احذف حسابك في AquaTerra World",
  intro: "AquaTerra World من AI Byte Consult Ltd. يمكنك حذف حسابك هنا، في التطبيق أو في أي متصفح. يتم الحذف فورًا ولا يمكن التراجع عنه.",
  deletedTitle: "يُحذف فورًا",
  deleted: [
    "عنوان بريدك الإلكتروني ورموز تسجيل الدخول والجلسات.",
    "اسمك كمواطن ومعرّفك @ وصورتك الرمزية.",
    "عناوين محافظ العملات الرقمية المرتبطة.",
    "محادثاتك مع NICS AI وموافقتك، وأفكارك ودعمك للأفكار.",
    "إشعاراتك وحضورك وموقعك على الخريطة.",
  ],
  keptTitle: "ما يبقى",
  kept: [
    "ما بنيته يبقى في العالم (الأرض والمباني والمزارع والطرق وTide): ينتقل إلى سجل مجهول باسم \"مقيم سابق\" لا يمكن لأحد الدخول إليه ولا يرتبط بك.",
    "سجلات المدفوعات ودفتر Tide (المبلغ والوقت ومرجع الدفع) تُحفظ دون بريدك، كما يقتضي قانون المحاسبة ولمنع الاحتيال. Revolut وMicrosoft وGoogle تحتفظ بسجلات مدفوعاتها وفق سياساتها الخاصة.",
  ],
  again: "إذا سجّلت الدخول لاحقًا بالبريد نفسه، تبدأ حسابًا جديدًا فارغًا. لا يمكن استعادة Tide وأراضي الحساب المحذوف.",
  errSession: "انتهت جلستك. يُرجى تسجيل الدخول مرة أخرى.",
  errFounder: `لا يمكن حذف حساب المؤسس من هنا. اكتب إلى ${MAIL}.`,
  errOther: `حدث خطأ ما. يُرجى المحاولة مرة أخرى، أو اكتب إلى ${MAIL}.`,
  done: "تم حذف حسابك.",
  home: "العودة إلى AquaTerra World",
  signInFirst: "للتأكد من أنك أنت، سجّل الدخول أولًا ببريد الحساب. نرسل رمزًا لمرة واحدة.",
  signIn: "سجّل الدخول للحذف",
  noAccess: `لم يعد لديك وصول إلى ذلك البريد؟ اكتب إلى ${MAIL} وسنساعدك.`,
  signedAs: "مسجّل الدخول باسم",
  typeTo: ["اكتب", "للتأكيد."] as [string, string],
  button: "احذف حسابي",
  more: ["المزيد في", "سياسة الخصوصية", " الخاصة بنا."] as [string, string, string],
};
