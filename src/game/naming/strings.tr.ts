import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h} sa ${m} dk` : m ? `${m} dk ${x} sn` : `${x} sn`;
};

export const tr: NamingStrings = {
  n,
  span,
  title: "İsim Müzayedesi",
  short: "İsim Müzayedesi",
  intro:
    "Adını AquaTerra World haritasına yaz. Her gün birkaç sokak, ada ve liman 24 saatliğine müzayedeye çıkar. En yüksek teklif, o yere onur adını verme hakkını kazanır; bu ad sonsuza dek her sakine görünür. Adresler hiç değişmez: adın onların yanında durur.",
  raised: (v: number) => `Devlet Hazinesi için ${n(v)} TIDE toplandı`,
  rules: (hours: number, step: number, snipe: number, lead: number) =>
    `Her lot ${hours} saat sürer. Yeni teklif, en yükseği en az %${step} geçmelidir. Son ${snipe} dakikadaki teklif süreyi ${snipe} dakika uzatır. Biri seni geçerse TIDE'ın hemen geri gelir. Aynı anda en fazla ${lead} lotta önde olabilirsin. Kazanan teklif Devlet Hazinesi'ne gider.`,
  kinds: { street: "Sokak", island: "Ada", port: "Liman" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "Şu anda müzayedede",
  endsIn: (s: string) => `bitişe ${s}`,
  ending: "kapanıyor…",
  reserve: (v: number) => `başlangıç ${n(v)} TIDE`,
  top: (v: number, who: string) => `${n(v)} TIDE · ${who}`,
  noBids: "Henüz teklif yok",
  bids: (k: number) => `${k} teklif`,
  youLead: "Öndesin",
  bid: "Teklif ver",
  minBid: (v: number) => `en az ${n(v)}`,
  showMap: "Haritada göster",
  free: (v: number, held: number) => `Serbest: ${n(v)} TIDE${held ? ` · tekliflerde: ${n(held)}` : ""}`,
  buyTide: "TIDE al",
  toName: "Kazandın! Ona bir ad ver",
  namePh: "Onur adı (3–28 harf)",
  save: "Adı ver",
  hall: "İsimler Salonu",
  hallEmpty: "Henüz ad yok. İlkleri tam şu anda kazanılıyor.",
  namedBy: (who: string) => `adı veren: ${who}`,
  waiting: (who: string) => `kazanan: ${who}, adı yakında`,
  clear: "Temizle",
  signIn: "Teklif vermek için giriş yap",
  honor: (name: string, who: string) => `“${name}” · onur adını veren: ${who}`,
  toast: {
    bid: (v: number) => `Teklif verildi: ${n(v)} TIDE. Bol şans!`,
    named: (s: string) => `“${s}” artık haritada.`,
    cleared: "Ad temizlendi.",
  },
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "Bulunamadı.",
    closed: "Bu lot kapandı.",
    low: "Teklifin en düşük tutarın altında.",
    limit: "Zaten izin verilen en fazla lotta öndesin.",
    insufficient: "Yeterli serbest TIDE yok.",
    name: "3–28 harf, rakam, boşluk, - ve ' kullan (bağlantı ya da marka adı olmaz).",
    named: "Zaten bir adı var.",
    taken: "Bu ad zaten haritada.",
    forbidden: "Bunu yalnızca Kurucu yapabilir.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<NamingError, string>,
};
