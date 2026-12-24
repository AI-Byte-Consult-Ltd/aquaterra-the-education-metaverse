import type { StartStrings } from "./strings";

export const tr: StartStrings = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "NICS AI'nın birlikte yönettiği, okyanuslar ve adalardan oluşan yaşayan bir simülasyon dünyası",
  loading: ["Adalar yükseliyor", "Okyanuslar doluyor", "Şehrin ışıkları yanıyor", "NICS AI uyanıyor"],
  ready: "Dünya hazır",
  tipLabel: "NICS ipucu",
  tips: [
    "Kıyı arsalarına iskele kurulabilir; teknelerin yanaşması için iskele gerekir.",
    "Yıldız Kervanı günde üç kez Yıldız Kapısı'ndan gelir ve iki saat kalır.",
    "Her yeni sakin 1.000 Tide ile başlar.",
    "Çiftlikler tüm arsada kurulur. Hasadı Şehir Pazarı'nda sat.",
    "Terra Incognita batıda sisin altında bekliyor. Onu Köprü açar.",
    "Her toprak Taş Devri'nden NICS'e kadar kendi teknoloji ağacında ilerler.",
    "Yasaları Birlik'te sakinler önerir ve oylar.",
  ],
  continueAs: (name: string) => `${name} olarak devam et`,
  continueHint: "Arsalarına dön",
  enter: "Dünyaya gir",
  start: "Oynamaya başla",
  startHint: "Ücretsiz · ilk arazin için 1.000 Tide",
  lookAround: "Önce etrafa bak",
  switchAccount: "Hesap değiştir",
  site: "AquaTerra hakkında",
};
