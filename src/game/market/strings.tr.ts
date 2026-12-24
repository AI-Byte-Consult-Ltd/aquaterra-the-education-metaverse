import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const tr: MarketStrings = {
  title: "Şehir Pazarı",
  backToWorld: "Dünyaya dön",
  intro:
    "AquaTerra'nın tüm malları tek yerde: hasat, deniz ürünleri, kaynaklar, yapı malzemeleri ve el işi mallar. Fiyatları sakinler belirler; Rezerv fiyatı, şehrin her zaman ödediği taban fiyattır.",
  stats: (goods: number, live: number, traded: number) => `${n(goods)} mal · ${n(live)} tanesinde açık emir var · 24 saatte ${n(traded)} birim el değiştirdi`,
  all: "Hepsi",
  search: "Mal ara",
  nothing: "Eşleşme yok.",
  reserve: "Rezerv",
  bid: "Alış",
  ask: "Satış",
  last: "Son",
  noOffers: "Henüz teklif yok",
  youHave: (u: number) => `Sende ${n(u)} var`,
  spread: (pct: number) => `fark %${pct.toFixed(0)}`,
  pick: "Emir defterini görmek ve ticaret yapmak için bir mal seç.",
  book: "Emir defteri",
  emptyBook: (price: string) => `Bu malın ticaretini henüz kimse yapmıyor. İlk sen ol: Rezerv fiyatına (${price} TIDE) yakın bir teklif iki taraf için de adildir.`,
  bestAsk: "En iyi tekliften al",
  bestBid: "En iyi alışa sat",
  atReserve: "Rezerv fiyatını kullan",
  receive: (v: number, tax: number) => `%${tax} vergiden sonra yaklaşık ${p2(v)} TIDE alırsın`,
  signIn: "Ticaret yapmak için giriş yap",
  sellAll: (u: number) => `Hepsi: ${n(u)}`,
  more: "Diğer pazarlar",
  tide: "Tide pazarı",
  tideNote: "TIDE al ya da sat",
  realty: "Emlak",
  realtyNote: "Arazi ve evler",
  caravan: "Yıldız Kervanı",
  caravanNote: "Nadir mallar",
  farm: "Çiftlikler",
  farmNote: "Kendin yetiştir",
  heritage: "Miras Limanı",
  heritageNote: "Eski NFT'leri takas et",
};
