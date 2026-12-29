import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const ar: UiStrings = {
  network: "لا اتصال بالمدينة. يُرجى المحاولة مرة أخرى.",
  signIn: "تسجيل الدخول",
  loading: "جارٍ التحميل…",
  profile: "الملف الشخصي",
  myPlots: {
    title: "قطعي",
    summary: (plots: number, districts: number, built: number, farms: number, works: number, piers: number): string =>
      `${n(plots)} قطعة في ${districts} ${districts === 1 ? "حي" : "أحياء"} · ${built} مبنية · ${farms} مزارع · ${works} شركات · ${piers} أرصفة`,
    allOnMap: "الكل على الخريطة",
    search: "العنوان أو الحي",
    allDistricts: "كل الأحياء",
    filters: { all: "الكل", empty: "أرض فارغة", built: "مبنية", farm: "مزارع", works: "شركات", pier: "أرصفة" } as Record<string, string>,
    noLand: ["لا تملك أرضًا بعد. افتح ", "خريطة العالم", " واشترِ قطعة."] as [string, string, string],
    floors: (f: number): string => `${f} طابقًا`,
    foundation: "أساس",
    cottage: "كوخ",
    access: { private: "خاص", public: "عام" } as Record<string, string>,
    onMap: "على الخريطة",
    openPlot: "افتح القطعة",
    noMatch: "لا قطع مطابقة.",
  },
  invite: {
    title: "ادعُ جارًا",
    viaPlay: (handle: string, gift: number, reward: number) => `شارك AquaTerra مع صديق. عندما يسجّل ويذكر اسمك، @${handle}، يحصل على ${n(gift)} Tide فورًا. وعندما يقوم بأول عملية شراء، تحصل أنت على ${n(reward)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `إذا لعب صديقك في ${bd} أيام مختلفة، يحصل على ${n(b)} إضافية. وإذا لعب ${ad} أيام خلال أول أسبوعين وامتلك قطعة أرض، تحصل أنت أيضًا على ${n(a)}.`,
    rules: (d: number) => `تصل مكافأة الشراء بعد ${d} أيام من الشراء. تُنفق عملات Tide المهداة داخل العالم ولا يمكن إرسالها إلى الآخرين.`,
    viaLink: (gift: number, reward: number) => `الصديق الذي ينضم برابطك يحصل على ${n(gift)} Tide فورًا. وعندما يقوم بأول عملية شراء، تحصل أنت على ${n(reward)} Tide.`,
    copy: "انسخ الدعوة",
    copied: "تم النسخ",
    share: "مشاركة",
    shareText: (handle: string, gift: number) => `انضم إليّ في AquaTerra World، عالم محاكاة حيّ. حمّل التطبيق، وسجّل، واذكر اسمي، @${handle}، في المحفظة ← ادعُ جارًا: تحصل على ${n(gift)} Tide إضافية.`,
    shareLink: (gift: number) => `انضم إليّ في AquaTerra World، عالم محاكاة حيّ. سجّل برابطي واحصل على ${n(gift)} Tide إضافية:`,
    placeholder: "من دعاك؟ @اسم الصديق",
    getGift: "احصل على الهدية",
    gift: (v: number) => `هدية الترحيب: +${n(v)} Tide`,
    invitedBy: (who: string) => `دعاك ${who}`,
    stats: (joined: number, settled: number, earned: number) => `انضموا بدعوتك: ${n(joined)} · استقروا: ${n(settled)} · ربحت: ${n(earned)} Tide`,
    youWereInvited: (who: string) => ` · دعاك ${who}`,
    errors: {
      not_found: "لا يوجد مقيم بهذا الاسم.",
      self: "هذا اسمك أنت.",
      already: "ذكرت بالفعل الصديق الذي دعاك.",
      too_late: "يمكن ذكر الصديق فقط في أيامك الأولى في العالم.",
      full: "هذا الصديق دعا بالفعل أكبر عدد من الجيران.",
      disabled: "الدعوات متوقفة الآن.",
    } as Record<string, string>,
  },
  webPush: {
    title: "ابقَ على اطلاع",
    body: "احصل على إشعار عندما تبدأ مكافأة Tide، أو تصل القافلة النجمية، أو تضرب عاصفة الساحل.",
    turnOn: "تفعيل",
    notNow: "ليس الآن",
    close: "إغلاق",
    on: "الإشعارات مفعّلة. سنخبرك عن مكافآت Tide والقافلة النجمية والعواصف.",
  },
  plot: {
    workers: "العمال",
    lives: (people: number): string => `${people === 1 ? "شخص واحد يسكن" : `${people} أشخاص يسكنون`} هنا ويعملون في شركات المالك ومزارعه.`,
    company: "الشركة",
    buildPier: "ابنِ رصيفًا",
    materials: "المواد",
    storeCovers: (v: number) => `مخزنك يغطي ${n(v)} TIDE منها.`,
    depot: "الناقص يأتي من مستودع البنّائين، ضمن السعر.",
    industry: "الصناعة",
    workforce: "القوى العاملة وطلبات المدينة",
    jobs: (workers: number, jobs: number, pct: number) => `شُغلت ${workers} من ${jobs} وظيفة · الإنتاج ${pct}%`,
    moreHomes: ". منازل أكثر تجلب عمالًا أكثر.",
    demolish: (pct: number) => `الهدم يعيد ${pct}% من المواد ومن 1 إلى 12 أداة إلى مخزنك.`,
  },
  firstResident: {
    label: "المقيم الأول",
    about: "من أوائل من استقروا في AquaTerra. أول عملية شراء Tide لك تجلب منارة NICS لقطعتك هدية.",
    buyNote: "هدية المقيم الأول: أول عملية شراء Tide لك تجلب أيضًا منارة NICS لقطعتك (مرة واحدة لكل مقيم).",
  },
  promoTitle: (pct: number) => `مكافأة Tide: +${pct}%`,
  promoToast: (pct: number, from: string, to: string) => `كل حزمة Tide تأتي مع ${pct}% Tide إضافية (${from} ← ${to}). لفترة محدودة.`,
  promoGet: "احصل على Tide",
  promo: (pct: number, ends: string) => `كل حزمة Tide تأتي مع ${pct}% Tide إضافية، تُضاف إلى محفظتك مع الشراء. تنتهي بعد ${ends}.`,
  planet: { loading: "جارٍ تحميل الكوكب…", none: "لا يوجد كوكب بهذا الرقم." },
  notFound: { text: "عذرًا! الصفحة غير موجودة", home: "العودة إلى الرئيسية" },
  state: { ideas: "أفكار لـ NICS", rich: "أغنى المقيمين", ideasTitle: "أفكار من المقيمين.", ideasBody: "يجمع NICS AI أفكار المقيمين للعالم وينقلها إلى المجلس. يطرحها المجلس للتصويت، والقرار للمقيمين." },
};
