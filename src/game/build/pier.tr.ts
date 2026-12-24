import type { PierError } from "./piers";
import type { PierText } from "./PierPanel";

const tide = (n: number) => `${n.toLocaleString("en")} TIDE`;

export const tr: PierText = {
  title: "İskele",
  none: "Bu arsa suya değiyor: kıyısında, evin yanında bir yanaşma yeri, iskele ya da liman kurulabilir.",
  levels: ["", "Yanaşma yeri", "İskele", "Liman"],
  lengths: ["", "Suya doğru 1 kare", "Suya doğru 2 kare", "Tekneler için geniş başlıklı 3 kare"],
  privateNote: (d: number) => `Özel: buraya yalnızca sen yanaşırsın. Bu arsaya ya da bu arsadan tekne yolculukların %${d} daha ucuzdur.`,
  publicNote: (d: number, cap: number) =>
    `Herkese açık: herkes yanaşabilir. Ziyaretçiler bağlama ücretini öder (en fazla ${cap} TIDE), yolculuk vergisi Devlet Hazinesi'ne gider. Senin yolculukların yine %${d} daha ucuzdur.`,
  private: "Özel",
  public: "Herkese açık",
  fee: "Bağlama ücreti",
  build: (name: string): string => `Kur: ${name}`,
  upgrade: (name: string): string => `Büyüt: ${name}`,
  cost: (cost: number, permit: number, h: number) => `${tide(cost)} + izin ${tide(permit)} · ${h === 1 ? "1 saat" : `${h} saat`}`,
  materials: "Önce depondaki ahşap, beton ve çelik kullanılır, bunlar için ücret alınmaz.",
  save: "Kaydet",
  remove: (n: number) => `İskeleyi kaldır (${tide(n)})`,
  confirm: "Onaylamak için tekrar dokun",
  building: (min: number) => `İnşaat sürüyor, kalan: ${min < 60 ? `${min} dk` : `${Math.floor(min / 60)} sa ${min % 60} dk`}`,
  visitorsPublic: (fee: number) => (fee > 0 ? `Herkese açık iskele · bağlama ${tide(fee)}` : "Herkese açık iskele · ücretsiz bağlama"),
  visitorsPrivate: "Özel iskele: buraya yalnızca sahibi yanaşır.",
  done: "Tamam",
  errors: {
    session: "Oturumun sona erdi. Tekrar giriş yap.",
    not_found: "Bu arsa henüz tapu sicilinde yok.",
    not_owner: "Burada yalnızca sahibi inşa edebilir.",
    not_coastal: "İskele için su kenarında bir arsa gerekir.",
    occupied: "Bu arsada zaten bir iskele var.",
    nothing_here: "Burada iskele yok.",
    max_level: "Bu zaten bir liman.",
    building: "Şu anki iş bitene kadar bekle.",
    water_owned: "İskele başka bir sakinin suyuna uzanırdı.",
    insufficient: "Yeterli TIDE yok. Hoş geldin paralarıyla yalnızca arazi alınır.",
    amount: "Ücret bu iskelenin sınırını aşıyor.",
    param: "Yanlış değer.",
    network: "İnşaat ofisi yanıt vermedi. Tekrar dene.",
  } satisfies Record<PierError, string>,
};
