import type { WinterStrings } from "./strings";

export const tr: WinterStrings = {
  greeting: "Mutlu yıllar!",
  until: "AquaTerra'da kış tatili, 5 Ocak'a kadar",
  snow: "Yağan kar",
  gift: (n: number) => `Bayram hediyen: ${n} TIDE`,
  open: "Aç",
  opened: (n: number) => `Mutlu yıllar! AquaTerra Rezervi'nden ${n} TIDE.`,
  cropNote: "5 Ocak'a kadar ekilebilir. Sonra istediğin zaman hasat et.",
  errors: {
    session: "Lütfen tekrar giriş yap.",
    claimed: "Bu hediyeyi zaten aldın.",
    over: "Tatil bitti.",
    treasury_empty: "Rezerv şu anda boş. Sonra tekrar dene.",
    network: "Bağlantı yok. Tekrar dene.",
  },
};
