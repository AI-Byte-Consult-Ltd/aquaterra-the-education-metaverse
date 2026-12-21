import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const ar: MarketStrings = {
  title: "سوق المدينة",
  backToWorld: "العودة إلى العالم",
  intro:
    "كل سلع AquaTerra في مكان واحد: المحاصيل، والمأكولات البحرية، والموارد، ومواد البناء، والسلع المصنوعة. المقيمون يحددون أسعارهم؛ وسعر الاحتياطي هو الحد الأدنى الذي تدفعه المدينة دائمًا.",
  stats: (goods: number, live: number, traded: number) => `${n(goods)} سلعة · ${n(live)} بطلبات مفتوحة · ${n(traded)} وحدة متداولة في 24 ساعة`,
  all: "الكل",
  search: "ابحث عن سلعة",
  nothing: "لا شيء مطابق.",
  reserve: "الاحتياطي",
  bid: "شراء بسعر",
  ask: "بيع بسعر",
  last: "آخر سعر",
  noOffers: "لا عروض بعد",
  youHave: (u: number) => `لديك ${n(u)}`,
  spread: (pct: number) => `الفارق ${pct.toFixed(0)}%`,
  pick: "اختر سلعة لترى دفتر طلباتها وتتداولها.",
  book: "دفتر الطلبات",
  emptyBook: (price: string) => `لا أحد يتداول هذه السلعة بعد. كن الأول: عرض قريب من سعر الاحتياطي (${price} TIDE) عادل للطرفين.`,
  bestAsk: "اشترِ بأفضل عرض",
  bestBid: "بع بأفضل طلب",
  atReserve: "استخدم سعر الاحتياطي",
  receive: (v: number, tax: number) => `تحصل على نحو ${p2(v)} TIDE بعد ضريبة ${tax}%`,
  signIn: "سجّل الدخول للتداول",
  sellAll: (u: number) => `الكل ${n(u)}`,
  more: "أسواق أخرى",
  tide: "بورصة Tide",
  tideNote: "شراء أو بيع TIDE",
  realty: "العقارات",
  realtyNote: "أراضٍ ومنازل",
  caravan: "القافلة النجمية",
  caravanNote: "سلع نادرة",
  farm: "المزارع",
  farmNote: "ازرع بنفسك",
  heritage: "ميناء التراث",
  heritageNote: "بادل NFT القديمة",
};
