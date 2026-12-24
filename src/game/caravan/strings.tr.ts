import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} sa ${m} dk` : `${m} dk`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" });

export const tr: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Yıldız Kervanı",
  short: "Kervan",
  merchant: "Zahir al-Najm",
  epithet: "Kehribar Yıldızların tüccarı",
  intro:
    "Tüccar Zahir al-Najm, yıldızların ötesindeki bir dünyadan kervanını günde birkaç kez Yıldız Kapısı'ndan geçirir. Hasat, deniz çiftliği ürünü, kaynak, malzeme ve Orbit malları alır; dünyasının ihtiyaç duyduğu şeylere iyi para öder. Ambarlarından, Şehir Pazarı'nda bulamayabileceğin nadir partiler satar. Yalnızca kısa bir süre kalır.",
  here: (leaves: number) => `Zahir, First Light City'de · ayrılmasına ${span(leaves)}`,
  away: (next: number, at: number) => `Kervan yıldızların ötesinde · sonraki geliş ${span(next)} sonra (${clock(at)})`,
  banner: (leaves: number) => `Yıldız Kervanı şehirde · kalan süre ${span(leaves)}`,
  bannerSoon: (next: number) => `Yıldız Kervanı'nın gelişine ${span(next)}`,
  visit: "Kervanı ziyaret et",
  showOnMap: "Haritada göster",
  schedule: "Bugünkü gelişler, senin saatinle",
  stays: (m: number) => `Her seferinde ${m} dakika kalır.`,
  greeting: [
    "Hasadın bereketli olsun dostum. Develerim senin malların gibisi için yedi gökyüzü aştı.",
    "Ah, First Light'tan bir tüccar! Bana deponu göster, ben de sana yıldızların fiyatını göstereyim.",
    "Benim dünyamda senin buğdayın altın, çeliğin şarkıdır. Gel, ticaret yapalım.",
  ],
  farewell: "Fenerlerim toplandı. Yıldızlar yeniden dönene dek hoşça kal.",
  buys: "Satın aldıkları",
  buysHint: "Dünyasının en çok istediği mallara daha yüksek fiyat öder. Parayı AquaTerra Rezervi'nden öder.",
  sells: "Sattıkları",
  sellsHint: "Ambarlarından nadir partiler. Yalnızca stok bitene kadar.",
  wanted: "Aranıyor",
  vsReserve: (pct: number) => (pct >= 0 ? `Rezerv'e göre +%${pct}` : `Rezerv'e göre %${pct}`),
  youHave: (u: number) => `Sende: ${n(u)}`,
  wantsLeft: (u: number) => `${n(u)} tane daha alır`,
  stockLeft: (u: number) => `Ambarında ${n(u)} var`,
  soldOut: "Tükendi",
  full: "Yeterince aldı",
  sell: "Sat",
  buy: "Satın al",
  all: "Hepsi",
  purse: (got: number, cap: number) => `Bu ziyarette sana hâlâ ${tide(Math.max(0, cap - got))} ödeyebilir (toplam ${tide(cap)}).`,
  purseCap: (u: number) => `Bu ziyarette kesesinde kalanla en fazla ${n(u)} tane alır.`,
  taxNote: (pct: number) => `Ona yaptığın her satıştan %${pct}, her alımdan da %${pct} ithalat harcı Devlet Hazinesi'ne gider.`,
  free: (v: number) => `Serbest Tide: ${tide(v)}`,
  signIn: "Tüccarla ticaret yapmak için giriş yap.",
  storehouse: "Depon",
  emptyStore: "Depon boş. Önce bir tarla hasat et ya da bir şirket işlet.",
  deals: "Kervanla işlemlerin",
  noDeals: "Henüz işlem yok.",
  dealSell: (q: number, g: string, net: number) => `Satıldı: ${n(q)} ${g} · alınan ${tide(net)}`,
  dealBuy: (q: number, g: string, cost: number) => `Alındı: ${n(q)} ${g} · ödenen ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `${n(q)} ${g} satıldı: ${tide(net)} (Devlet Hazinesi'ne vergi ${tide(tax)})`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `${n(q)} ${g} alındı: ${tide(cost)} + ${tide(tax)} ithalat harcı`,
  traders: (k: number) => `Bu ziyarette onunla ticaret yapan sakin: ${n(k)}`,
  farm: "Çiftlikler ve pazar",
  errors: {
    session: "Lütfen tekrar giriş yap.",
    away: "Kervan gitti. Bir sonraki gelişte yine uğra.",
    good: "Bunun ticaretini yapmıyor.",
    units: "Birim sayısını kontrol et.",
    nothing: "Deponda yeterince yok.",
    demand: "Bu ziyarette bu maldan istediği kadar aldı.",
    purse: "Bu ziyarette sana ödeyebileceği her şeyi ödedi.",
    too_little: "Bir tam TIDE etmeyecek kadar az.",
    not_sold: "Bu ziyarette bu malı satmıyor.",
    stock: "Tükendi.",
    insufficient: "Yeterli serbest Tide yok (hoş geldin Tide'ı yalnızca arazi içindir).",
    action: "Bir şeyler ters gitti.",
    network: "Kervanla bağlantı yok. Tekrar dene.",
  } satisfies Record<CaravanError, string>,
};
