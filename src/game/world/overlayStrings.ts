import type { Language } from "@/i18n/translations";

/** The two round buttons that keep the map free on a phone: the news and the map buttons. */
const all: Partial<Record<Language, { news: string; tools: string }>> = {
  en: { news: "News", tools: "Map buttons" },
  fr: { news: "Nouvelles", tools: "Boutons de la carte" },
  it: { news: "Novità", tools: "Pulsanti della mappa" },
  de: { news: "Neuigkeiten", tools: "Kartentasten" },
  es: { news: "Novedades", tools: "Botones del mapa" },
  pt: { news: "Novidades", tools: "Botões do mapa" },
  bg: { news: "Новини", tools: "Бутони на картата" },
  id: { news: "Kabar", tools: "Tombol peta" },
  vi: { news: "Tin mới", tools: "Nút bản đồ" },
  zh: { news: "新消息", tools: "地圖按鈕" },
  ja: { news: "お知らせ", tools: "地図のボタン" },
  ko: { news: "새 소식", tools: "지도 버튼" },
  tr: { news: "Haberler", tools: "Harita düğmeleri" },
  th: { news: "ข่าวใหม่", tools: "ปุ่มแผนที่" },
  ar: { news: "الأخبار", tools: "أزرار الخريطة" },
};

export const overlayStrings = (language: Language) => all[language] ?? all.en!;
