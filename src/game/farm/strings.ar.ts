import type { CropGroup, FarmError } from "./api";
import type { FarmStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const cents = (v: number) => (Math.floor(v * 100 + 1e-6) / 100).toFixed(2);
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 })} TIDE`;

function left(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const mins = Math.ceil(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} س ${m} د` : `${m} د`;
}

/** Name with icon of any good in the storehouse: crops, materials and Orbit goods (sky + resource). */
export function goodName(t: { crops: Record<string, string>; icons: Record<string, string> }, k: string) {
  if (!t.crops[k] && k.startsWith("sky")) return `🛰️ ${k.slice(3, 4).toUpperCase()}${k.slice(4)} (Orbit)`;
  return `${t.icons[k] ?? ""} ${t.crops[k] ?? k}`;
}

export const ar: FarmStrings = {
  n,
  tide,
  price,
  title: "المزارع",
  short: "المزارع",
  backToWorld: "العودة إلى العالم",
  intro:
    "حوّل أرضك إلى حقل، أو قطعتك المائية إلى مزرعة بحرية لبلح البحر والروبيان والأسماك. المحصول يغطي القطعة كلها: اشترِ البذور، وانتظر حتى ينمو، واحصده إلى حظيرتك. بع المحصول لمقيمين آخرين في سوق المدينة، أو لاحتياطي AquaTerra بسعره الأساسي.",
  stats: (fields: number, farmers: number) => `${n(fields)} ${fields === 1 ? "حقل ينمو" : "حقول تنمو"} · ${n(farmers)} ${farmers === 1 ? "مزارع" : "مزارعين"}`,
  signIn: "سجّل الدخول لتزرع أرضك.",
  crops: {
    rose: "ورد", tulip: "توليب", sunflower: "دوّار الشمس", lavender: "خزامى",
    strawberry: "فراولة", grape: "عنب", apple: "تفاح", orange: "برتقال",
    carrot: "جزر", potato: "بطاطس", tomato: "طماطم", pumpkin: "يقطين",
    pine: "شجرة التنوب", wheat: "قمح", rice: "أرز", tea: "شاي", coffee: "قهوة", mussel: "بلح البحر", shrimp: "روبيان", fish: "سمك",
    saffron: "زعفران", truffle: "كمأة", vanilla: "فانيليا", pearl: "لؤلؤ", kelp: "طحالب بحرية", sushi: "سوشي", soap: "صابون بحري",
    wood: "خشب", clay: "طين", stone: "حجر", sand: "رمل", iron: "خام الحديد", copper: "خام النحاس", gold: "ذهب", oil: "نفط خام",
    bricks: "طوب", steel: "فولاذ", glass: "زجاج", concrete: "خرسانة", materials: "مواد البناء",
    furniture: "أثاث", tools: "أدوات", engine: "محرك", appliances: "أجهزة منزلية", car: "سيارة", boat: "قارب",
    seapod: "طقم كبسولة بحرية", satellite: "قمر صناعي", nicscore: "شريحة NICS Core",
  } as Record<string, string>,
  icons: {
    rose: "🌹", tulip: "🌷", sunflower: "🌻", lavender: "💜", strawberry: "🍓", grape: "🍇", apple: "🍎", orange: "🍊",
    carrot: "🥕", potato: "🥔", tomato: "🍅", pumpkin: "🎃", wheat: "🌾", pine: "🎄", rice: "🍚", tea: "🍵", coffee: "☕️", mussel: "🦪", shrimp: "🦐", fish: "🐟",
    saffron: "🌸", truffle: "🍄", vanilla: "🌼", pearl: "⚪", kelp: "🌿", sushi: "🍣", soap: "🧼",
    wood: "🪵", clay: "🟫", stone: "🪨", sand: "⏳", iron: "⛏️", copper: "🟠", gold: "🥇", oil: "🛢️",
    bricks: "🧱", steel: "🔩", glass: "🪟", concrete: "🏗️", materials: "📦",
    furniture: "🪑", tools: "🛠️", engine: "⚙️", appliances: "📺", car: "🚗", boat: "🚤", seapod: "🫧", satellite: "🛰️", nicscore: "💠",
  } as Record<string, string>,
  groups: { flowers: "زهور", fruit: "فاكهة", vegetables: "خضار", grain: "حبوب", plantation: "مزارع كبيرة", sea: "مزرعة بحرية",
    raw: "موارد خام", material: "مواد البناء", orbit: "من المدار", crafted: "سلع مصنوعة" },
  hours: (h: number) => (h >= 24 && h % 24 === 0 ? (h === 24 ? "يوم واحد" : `${h / 24} أيام`) : `${h} س`),
  myFields: "حقولي",
  noPlots: "ليست لديك أرض بعد. اشترِ قطعة في العالم أولًا.",
  blockLand: "مصنع قائم هنا: لا شيء ينمو.",
  blockWorks: "شركة تعمل هنا. فكّكها في الصناعة لتزرع هذه الأرض.",
  sections: { farm: "المحاصيل", industry: "الموارد والمواد", craft: "المصنوعات", orbit: "المدار" } as Record<string, string>,
  blockBuilding: "بنيت منزلًا هنا. اهدمه في نافذة القطعة لتزرع هذه الأرض.",
  empty: "جاهزة للزراعة",
  choose: "اختر محصولًا",
  growing: (crop: string, units: number, iso: string) => `${crop}: ${n(units)} تنضج بعد ${left(iso)}`,
  ripe: (crop: string, units: number, wilts: string) => `${crop}: ${n(units)} ناضجة! احصد خلال ${left(wilts)} وإلا ذبل نصفها.`,
  wilted: (crop: string) => `${crop}: ذبلت، بقي النصف`,
  harvest: "احصد",
  harvestAll: "احصد كل الناضج",
  dig: "اقتلع",
  digConfirm: "البذور ستضيع. المس مرة أخرى",
  planted: (seed: number) => `زُرعت. كلّفت البذور ${tide(seed)}.`,
  harvested: (fields: number, units: number) => `حُصد ${n(fields)} ${fields === 1 ? "حقل" : "حقول"}: ${n(units)} وحدة إلى الحظيرة.`,
  share: "مشاركة",
  shareText: "شاهد مزرعتي في AquaTerra World: لقد جمعت المحصول للتو. تعال وازرع بجواري!",
  destroyed: (k: number) => (k === 1 ? "بُني فوق حقل واحد فضاع." : `بُني فوق ${n(k)} حقول فضاعت.`),
  barn: "الحظيرة",
  barnEmpty: "الحظيرة فارغة. احصد حقلًا أو اشترِ من السوق.",
  reserve: "بِع للاحتياطي",
  reserveNote: (cap: number, today: number, tax: number) =>
    `يشتري الاحتياطي بسعره الأساسي، حتى ${tide(cap)} في اليوم (اليوم ${tide(today)}). ${tax}% ضريبة دخل تذهب إلى خزينة الدولة.`,
  sold: (units: number, crop: string, t: number, carry: number) =>
    `بِيع ${n(units)} ${crop} للاحتياطي مقابل ${tide(t)}.` + (carry > 0 ? ` بقي ${cents(carry)} TIDE في رصيدك لدى الاحتياطي.` : ""),
  worth: (v: number) => `يدفع الاحتياطي ${cents(v)} TIDE`,
  credit: (c: number) => `رصيدك لدى الاحتياطي: ${cents(c)} TIDE. المبيعات الصغيرة تتجمع هنا وتُدفع حين تبلغ TIDE كاملة.`,
  market: "بِع في السوق",
  marketMoved: "سوق المدينة",
  marketMovedNote: "المحاصيل والموارد والسلع المصنوعة: لكل دفتر طلبات صفحته الخاصة الآن.",
  marketNote: (tax: number) => `المقيمون يتاجرون فيما بينهم بأسعارهم. تُطابق الطلبات بسعر الطلب الأسبق. البائع يدفع ${tax}% ضريبة لخزينة الدولة.`,
  crop: "المحصول",
  reservePrice: "الاحتياطي",
  bid: "أفضل طلب شراء",
  ask: "أفضل عرض بيع",
  last: "آخر سعر",
  volume: "24 س",
  asks: "بيع",
  bids: "شراء",
  trades: "آخر الصفقات",
  noOrders: "لا طلبات بعد.",
  buy: "اشترِ",
  sell: "بِع",
  qty: "الوحدات",
  priceEach: "سعر الوحدة",
  total: (v: number) => `الإجمالي ${tide(v)}`,
  place: (side: "buy" | "sell"): string => (side === "buy" ? "ضع طلب شراء" : "ضع طلب بيع"),
  filled: (fills: number) => (fills > 0 ? `وُضع الطلب: ${fills === 1 ? "تمت صفقة واحدة" : `تمت ${n(fills)} صفقات`}.` : "وُضع الطلب في دفتر الطلبات."),
  myOrders: "طلباتي المفتوحة",
  orderLine: (side: "buy" | "sell", left: number, qty: number, crop: string, p: number) =>
    `${side === "buy" ? "شراء" : "بيع"} ${n(left)}/${n(qty)} ${crop} بسعر ${price(p)}`,
  cancel: "إلغاء",
  cancelled: "أُلغي الطلب وأُعيدت البضائع المحجوزة.",
  free: (v: number) => `متاح للإنفاق: ${tide(v)}`,
  history: "السجل",
  log: {
    plant: (c: string, u: number, t: number) => `زُرع ${c} (بذور ${tide(t)})`,
    harvest: (c: string, u: number) => `حُصد ${n(u)} ${c}`,
    clear: (c: string) => `اقتُلع ${c}`,
    reserve: (c: string, u: number, t: number) => `بِيع ${n(u)} ${c} للاحتياطي مقابل ${tide(t)}`,
    buy: (c: string, u: number, t: number) => `اشتُري ${n(u)} ${c} مقابل ${tide(t)}`,
    sell: (c: string, u: number, t: number) => `بِيع ${n(u)} ${c} في السوق، استُلم ${tide(t)}`,
    barter: (c: string, u: number) => `استُلم ${n(u)} ${c} بالمقايضة`,
    produce: (c: string, u: number) => `جُمع ${n(u)} ${c} من شركة`,
    setup: (c: string, u: number, t: number) => `أُنشئت شركة ${c} (${tide(t)})`,
    dismantle: (c: string) => `فُكّكت شركة ${c}`,
    feed: (c: string, u: number) => `سُمّدت الحقول بـ ${n(u)} ${c}`,
    ship: (c: string, u: number) => `شُحن ${n(u)} ${c} من المدار`,
    build: (c: string, u: number, t: number) => `بُني بموادك الخاصة، ووُفّر ${tide(t)}`,
    salvage: (c: string, u: number) => `استُعيدت ${n(u)} وحدة من المواد من مبنى مهدوم`,
    city: (c: string, u: number, t: number) => `سُلّم ${n(u)} ${c} لطلب المدينة، استُلم ${tide(t)}`,
    project: (c: string, u: number) => `قُدّم ${n(u)} ${c} لمشروع المدينة`,
    farmorder: (c: string, u: number, t: number) => `سُلّم ${n(u)} ${c} لطلب، وحصلت على ${tide(t)}`,
  } as Record<string, (c: string, u: number, t: number) => string>,
  logOther: (c: string, u: number) => `${c} ${n(u)}`.trim(),
  close: "إغلاق",
  errors: {
    session: "يُرجى تسجيل الدخول مرة أخرى.",
    not_found: "غير موجود.",
    not_owner: "المالك وحده يمكنه زراعة هذه القطعة.",
    crop: "محصول غير معروف.",
    land: "لا شيء ينمو هنا.",
    building: "مبنى قائم هنا.",
    planted: "شيء ما ينمو هنا بالفعل.",
    not_ripe: "لا شيء ناضج بعد.",
    insufficient: "لا توجد Tide حرة كافية (Tide الترحيبية للأرض فقط).",
    nothing: "لا يوجد ما يكفي في الحظيرة.",
    units: "تحقق من عدد الوحدات.",
    too_little: "أقل من أن يساوي TIDE كاملة.",
    cap: "اشترى الاحتياطي منك حده اليومي. جرّب سوق المدينة أو عد غدًا.",
    side: "اختر شراء أو بيع.",
    price: "تحقق من السعر (0.01 TIDE على الأقل).",
    too_many: "طلبات مفتوحة كثيرة جدًا. ألغِ واحدًا أولًا.",
    place: "هذا لا ينمو هنا: المزارع البحرية للقطع المائية، والمحاصيل لليابسة.",
    works: "شركة تعمل على هذه القطعة.",
    action: "حدث خطأ ما.",
    no_free: "كل الحقول المناسبة مزروعة بالفعل.",
    expired: "انتهى هذا الطلب.",
    rare_limit: "لديك بالفعل أقصى عدد من المحاصيل النادرة في وقت واحد.",
    network: "لا اتصال بمكتب الزراعة. حاول مرة أخرى.",
  },
};
