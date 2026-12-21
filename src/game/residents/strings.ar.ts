import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const ar: ResidentsStrings = {
  avatarTitle: "صورتك الرمزية",
  chooseAvatar: "اختر صورتك الرمزية",
  avatarIntro: "هكذا يراك المقيمون الآخرون على الخريطة. يمكنك تغييرها في أي وقت من ملفك الشخصي.",
  styles: {
    drop: "قطرة",
    explorer: "مستكشف",
    builder: "بنّاء",
    sailor: "بحّار",
    scholar: "عالِم",
    pilot: "طيّار",
    diver: "غوّاص",
    robot: "روبوت",
    astronaut: "رائد فضاء",
    wisp: "شعلة",
  },
  colour: "اللون",
  visible: "أظهرني على الخريطة للمقيمين الآخرين",
  visibleHint: "عند إيقاف هذا، لا يراك أحد غيرك على الخريطة. أنت ما زلت ترى نفسك.",
  save: "حفظ الصورة الرمزية",
  saving: "جارٍ الحفظ…",
  saved: "تم الحفظ",
  next: "التالي",
  skip: "تخطَّ الآن",
  online: (n: number) => (n === 1 ? "مقيم واحد متصل" : `${n.toLocaleString("en")} مقيمين متصلون`),
  recent: (n: number) => (n === 1 ? "مقيم واحد في آخر 3 أيام" : `${n.toLocaleString("en")} مقيمين في آخر 3 أيام`),
  aloneNow: "لا يوجد مقيمون آخرون متصلون الآن",
  showResidents: "إظهار المقيمين",
  hideResidents: "إخفاء المقيمين",
  residentAway: "غائب",
  errors: {
    session: "انتهت جلستك. يُرجى تسجيل الدخول مرة أخرى.",
    style: "اختر إحدى الصور الرمزية.",
    hue: "اختر أحد الألوان.",
    action: "غير ممكن.",
    network: "مشكلة في الاتصال. تحقق من الإنترنت وحاول مرة أخرى.",
  },
};
