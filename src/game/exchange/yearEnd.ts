import type { Language } from "@/i18n/translations";

/** The greeting under the Tide bonus in the news of the map around New Year (Alexander, 2026-12-31). */
const GREETING: Record<Language, string> = {
  en: "Happy New Year!",
  fr: "Bonne année !",
  it: "Buon anno!",
  de: "Ein frohes neues Jahr!",
  id: "Selamat Tahun Baru!",
  vi: "Chúc mừng năm mới!",
  zh: "新年快樂！",
  ar: "سنة جديدة سعيدة!",
  bg: "Честита Нова година!",
  ru: "С Новым годом!",
  es: "¡Feliz Año Nuevo!",
  pt: "Feliz Ano Novo!",
  ja: "よいお年を！",
  ko: "새해 복 많이 받으세요!",
  tr: "Mutlu yıllar!",
  th: "สวัสดีปีใหม่!",
};

/** Only while the resident's own calendar shows 31 December or 1 January. */
export const yearEndGreeting = (language: Language, now: Date) =>
  (now.getMonth() === 11 && now.getDate() === 31) || (now.getMonth() === 0 && now.getDate() === 1) ? GREETING[language] : null;
