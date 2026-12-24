import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "şimdi" : s < 3600 ? `${Math.floor(s / 60)} dk` : s < 86400 ? `${Math.floor(s / 3600)} sa` : `${Math.floor(s / 86400)} gün`;
};

export const tr: SocialStrings = {
  n,
  ago,
  title: "Şehir Meydanı",
  short: "Şehir Meydanı",
  intro:
    "Komşularınla tanış. Şehir sohbetinde ya da semtinin odasında konuş, arsaları ziyaret edip ziyaretçi defterlerini imzala, sevdiğin yerleri beğen.",
  tabs: { chat: "Sohbet", visit: "Ziyaret et ve imzala", mine: "Ziyaretçi defterim" } as Record<string, string>,
  city: "Tüm şehir",
  district: (d: string) => d,
  placeholder: "Güzel bir şey söyle…",
  send: "Gönder",
  noMessages: "Henüz mesaj yok. Sohbeti sen başlat.",
  report: "Bildir",
  reported: "Bildirildi",
  remove: "Sil",
  chatRules: (max: number) => `Düz metin, en fazla ${max} karakter, bağlantı yok. Üç bildirim bir mesajı gizler.`,
  visitIntro: (tide: number, per: number) =>
    `Semtindeki arsaları ziyaret et ve ziyaretçi defterlerini imzala: her imza için sahibine Rezerv'den ${n(tide)} TIDE gider. Günde en fazla ${per} imza.`,
  signsToday: (k: number, max: number) => `bugün ${k}/${max} imza`,
  notePh: "Bir not bırak",
  sign: "İmzala",
  signed: "Bugün imzalandı",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} ziyaret`,
  owner: (o: string) => `sahibi ${o}`,
  popular: "En çok beğenilen arsalar",
  noPopular: "Henüz beğeni yok.",
  nothingToVisit: "Burada henüz ziyaret edilecek komşu arsası yok.",
  mineIntro: (v: number, l: number) => `Arsalarında ${n(v)} ziyaretçi · ${n(l)} beğeni`,
  noGuests: "Ziyaretçi defterlerini henüz kimse imzalamadı.",
  myPlots: "Arsaların",
  signIn: "Katılmak için giriş yap",
  toast: { signed: "İmzalandı. Sahibi görecek.", liked: "Beğenildi", unliked: "Beğeni kaldırıldı", reported: "Teşekkürler, bildirildi." },
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "Bulunamadı.",
    own: "Bu senin kendi arsan.",
    limit: "Bugün başka imza atılamaz.",
    link: "Bağlantılara izin yok.",
    empty: "Önce bir şey yaz.",
    slow: "Biraz yavaşla.",
    signed: "Bugün zaten imzaladın.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<SocialError, string>,
};
