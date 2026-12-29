import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const tr: UiStrings = {
  network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  signIn: "Giriş yap",
  loading: "Yükleniyor…",
  profile: "Profil",
  myPlots: {
    title: "Arsalarım",
    summary: (plots: number, districts: number, built: number, farms: number, works: number, piers: number): string =>
      `${districts} semtte ${n(plots)} arsa · ${built} yapılı · ${farms} çiftlik · ${works} şirket · ${piers} iskele`,
    allOnMap: "Hepsi haritada",
    search: "Adres ya da semt",
    allDistricts: "Tüm semtler",
    filters: { all: "Hepsi", empty: "Boş arazi", built: "Yapılı", farm: "Çiftlikler", works: "Şirketler", pier: "İskeleler" } as Record<string, string>,
    noLand: ["Henüz arazin yok. Bir arsa almak için şunu aç: ", "dünya haritası", "."] as [string, string, string],
    floors: (f: number): string => `${f} kat`,
    foundation: "Temel",
    cottage: "Kır evi",
    access: { private: "özel", public: "herkese açık" } as Record<string, string>,
    onMap: "Haritada",
    openPlot: "Arsayı aç",
    noMatch: "Eşleşen arsa yok.",
  },
  invite: {
    title: "Bir komşu getir",
    viaPlay: (handle: string, gift: number, reward: number) => `AquaTerra'yı bir arkadaşınla paylaş. Kaydolup senin adını, @${handle}, yazınca hemen ${n(gift)} Tide alır. İlk alımını yapınca sen ${n(reward)} Tide alırsın.`,
    play: (b: number, bd: number, a: number, ad: number) => `Arkadaşın ${bd} farklı günde oynarsa ${n(b)} daha alır. İlk iki haftasında ${ad} gün oynar ve bir arsası olursa sen de ${n(a)} alırsın.`,
    rules: (d: number) => `Satın alma ödülü, satın almadan ${d} gün sonra gelir. Hediye Tide dünyada harcanır, başkasına gönderilemez.`,
    viaLink: (gift: number, reward: number) => `Bağlantınla katılan arkadaş hemen ${n(gift)} Tide alır. İlk alımını yapınca sen ${n(reward)} Tide alırsın.`,
    copy: "Daveti kopyala",
    copied: "Kopyalandı",
    share: "Paylaş",
    shareText: (handle: string, gift: number) => `Yaşayan bir simülasyon dünyası olan AquaTerra World'de bana katıl. Uygulamayı indir, kaydol ve Cüzdan → Bir komşu getir bölümüne adımı, @${handle}, yaz: ${n(gift)} Tide fazladan alırsın.`,
    shareLink: (gift: number) => `Yaşayan bir simülasyon dünyası olan AquaTerra World'de bana katıl. Bağlantımla kaydol, ${n(gift)} Tide fazladan al:`,
    placeholder: "Seni kim davet etti? Arkadaşının @adı",
    getGift: "Hediyeyi al",
    gift: (v: number) => `Hoş geldin hediyesi: +${n(v)} Tide`,
    invitedBy: (who: string) => `Davet eden: ${who}`,
    stats: (joined: number, settled: number, earned: number) => `Davetinle katılan: ${n(joined)} · yerleşen: ${n(settled)} · kazanılan: ${n(earned)} Tide`,
    youWereInvited: (who: string) => ` · seni davet eden: ${who}`,
    errors: {
      not_found: "Bu adda bir sakin yok.",
      self: "Bu senin kendi adın.",
      already: "Seni davet eden arkadaşı zaten yazdın.",
      too_late: "Arkadaşın adı yalnızca dünyadaki ilk günlerinde yazılabilir.",
      full: "Bu arkadaş zaten en fazla sayıda komşu davet etti.",
      disabled: "Davetler şu anda durduruldu.",
    } as Record<string, string>,
  },
  webPush: {
    title: "Haberdar ol",
    body: "Tide bonusu başlayınca, Yıldız Kervanı gelince ya da kıyıya fırtına vurunca bildirim al.",
    turnOn: "Aç",
    notNow: "Şimdi değil",
    close: "Kapat",
    on: "Bildirimler açık. Tide bonuslarını, Yıldız Kervanı'nı ve fırtınaları haber vereceğiz.",
  },
  plot: {
    workers: "İşçiler",
    lives: (people: number): string => `Burada ${people} kişi yaşıyor ve sahibinin şirketlerinde ve çiftliklerinde çalışıyor.`,
    company: "Şirket",
    buildPier: "İskele yap",
    materials: "Malzemeler",
    storeCovers: (v: number) => `Bunun ${n(v)} TIDE'lık kısmını depon karşılıyor.`,
    depot: "Eksikler, fiyatın içinde, Yapı Deposu'ndan gelir.",
    industry: "Sanayi",
    workforce: "İş gücü ve şehir siparişleri",
    jobs: (workers: number, jobs: number, pct: number) => `${jobs} işten ${workers} tanesi dolu · üretim %${pct}`,
    moreHomes: ". Daha çok ev, daha çok işçi getirir.",
    demolish: (pct: number) => `Yıkım, malzemenin %${pct} kadarını ve 1 ile 12 arası alet depona geri verir.`,
  },
  firstResident: {
    label: "İlk Sakin",
    about: "AquaTerra'ya yerleşen ilk insanlardan biri. İlk Tide alımın, arsan için hediye bir NICS Feneri getirir.",
    buyNote: "İlk Sakin hediyesi: ilk Tide alımın ayrıca arsan için bir NICS Feneri getirir (sakin başına bir kez).",
  },
  promoTitle: (pct: number) => `Tide bonusu: +%${pct}`,
  promoToast: (pct: number, from: string, to: string) => `Her Tide paketi %${pct} fazladan Tide ile gelir (${from} → ${to}). Sınırlı süre.`,
  promoGet: "Tide al",
  promo: (pct: number, ends: string) => `Her Tide paketi, alımla birlikte cüzdanına eklenen %${pct} fazladan Tide ile gelir. Bitişe ${ends}.`,
  planet: { loading: "Gezegen yükleniyor…", none: "Bu numarada gezegen yok." },
  notFound: { text: "Hay aksi! Sayfa bulunamadı", home: "Ana sayfaya dön" },
  state: { ideas: "NICS için fikirler", rich: "En zengin sakinler", ideasTitle: "Sakinlerden fikirler.", ideasBody: "NICS AI, sakinlerin dünya için fikirlerini toplar ve Konsey'e iletir. Konsey onları oylamaya sunar, kararı sakinler verir." },
};
