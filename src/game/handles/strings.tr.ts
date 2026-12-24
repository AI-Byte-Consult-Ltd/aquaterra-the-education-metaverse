import type { HandleError } from "./api";
import type { HandleStrings } from "./strings";

export const tr: HandleStrings = {
  label: "@handle adın",
  hint: "Benzersizdir; Latin harfleri, rakamlar ve _ (3–20). Sakinler sana bununla Tide gönderir.",
  pickTitle: "@handle adını seç",
  pickIntro: "Adın başkasında da olabilir, @handle adın olamaz. Diğer sakinler seni bununla bulur ve sana Tide gönderir.",
  suggested: "Bunu adından oluşturduk. Kalsın ya da kendin yaz.",
  autoNote: "Adından oluşturuldu. Bir kez ücretsiz değiştirebilirsin.",
  nextChange: (date: string) => `Yeniden değiştirebileceğin tarih: ${date}.`,
  checking: "Kontrol ediliyor…",
  free: (h: string) => `@${h} boşta`,
  save: "Kaydet",
  saved: "Kaydedildi",
  keep: "Kalsın ve devam et",
  changed: (h: string) => `@handle adın artık @${h}`,
  searchHint: "@handle ya da ad yaz",
  noMatches: "Sakin bulunamadı",
  errors: {
    session: "Oturumun sona erdi. Lütfen tekrar giriş yap.",
    format: "3–20 Latin harfi, rakam ya da _ kullan (başta ve sonda _ olmaz).",
    reserved: "Bu @handle ayrılmış.",
    taken: "Bu @handle alınmış. Başka birini dene.",
    too_soon: "@handle adını yakın zamanda değiştirdin. Lütfen bekle.",
    network: "Bağlantı sorunu. İnternetini kontrol edip tekrar dene.",
  } satisfies Record<HandleError, string>,
};
