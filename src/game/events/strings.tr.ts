import type { NewsStrings } from "./strings";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
};

export const tr: NewsStrings = {
  span,
  title: "Piyasa Haberleri",
  short: "Piyasa Haberleri",
  intro:
    "Dünya canlıdır, fiyatları da öyle. Kuraklıklar, fırtınalar, yeni maden damarları ve inşaat patlamaları, ilgili malların Rezerv fiyatını bir ila üç gün boyunca değiştirir. Her şey buna uyar: Rezerv'e satış, ticaret yolları, yük sözleşmeleri, Yapı Deposu. Fiyat fırlayınca sat, düşünce bekle.",
  now: "Şu anda olanlar",
  quiet: "Piyasalarda sakin bir gün. Yeni bir olay gün dönümünde başlayabilir.",
  past: "Yakın geçmiş",
  ends: (s: string) => `bitişe ${s}`,
  nextDay: (s: string) => `Sonraki haber: ${s} sonra`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Güncel fiyatlar",
  failed: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  kind: {
    drought: { emoji: "🌵", title: "Kuraklık", text: "Güneyde tarlalar kurudu: meyve, sebze ve tahıl az." },
    bumper: { emoji: "🌾", title: "Bereketli hasat", text: "Ambarlar dolup taşıyor: meyve, sebze ve tahıl ucuz." },
    stormsea: { emoji: "🌊", title: "Fırtına tekneleri limanda tutuyor", text: "Deniz dalgalı: rıhtımlarda balık, midye ve karides az." },
    calmsea: { emoji: "🐟", title: "Sakin deniz, dolu ağlar", text: "Uzun süren sakin hava ve bol av: deniz ürünleri ucuz." },
    boom: { emoji: "🏗️", title: "İnşaat patlaması", text: "Her yerde vinçler: tuğla, beton, çelik, cam ve yapı malzemesi aranıyor." },
    orestrike: { emoji: "⛏️", title: "Maden damarı bulundu", text: "Tepelerde zengin yeni bir damar: demir, bakır ve taş bol." },
    goldrush: { emoji: "🪙", title: "Altına hücum", text: "Bugün herkes altın istiyor." },
    oilglut: { emoji: "🛢️", title: "Petrol bolluğu", text: "Tanklar dolu: petrol ucuz." },
    festival: { emoji: "🌷", title: "Çiçek festivali", text: "Şehir her sokağı süslüyor: çiçekler iyi fiyata gidiyor." },
    frost: { emoji: "❄️", title: "Plantasyonlarda don", text: "Soğuk bir gece çay ve kahveyi vurdu." },
    techfair: { emoji: "🤖", title: "Teknoloji fuarı", text: "El işi mallar şehrin dilinde." },
    timber: { emoji: "🪵", title: "Kereste bolluğu", text: "Piyasada fazla ahşap, kil ve kum var." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};
