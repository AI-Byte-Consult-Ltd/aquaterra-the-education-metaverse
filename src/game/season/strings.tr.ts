import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
};

export const tr: SeasonStrings = {
  n,
  days,
  title: "Sezonlar",
  short: "Sezon Bileti",
  seasonName: (k: string) => `${({ tides: "Gelgitler", embers: "Közler", bloom: "Çiçekler", stars: "Yıldızlar", harvest: "Hasat", storms: "Fırtınalar", lanterns: "Fenerler", frost: "Ayaz" } as Record<string, string>)[k] ?? k} Sezonu`,
  seasonNo: (s: number) => `${s}. Sezon`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Şehir her sezon görevler verir. Çiftçilik yap, balık tut, kıyıda yürü, hazine ara, yolculuk et ve inşa et: gerçekten yaptığın her şey sayılır. XP kazan, 20 seviye tırman ve ödülleri al. Altın Bilet ile her seviye daha çok öder, NICS yadigârları da verir.",
  signIn: "Sezona katılmak için giriş yap",
  endsIn: (s: string) => `Bitişe ${s}`,
  level: (l: number, max: number) => `Seviye ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `Sonraki seviyeye ${n(x)} XP`,
  maxed: "En üst seviyeye ulaşıldı",
  checkin: (xp: number) => `Günlük giriş · +${xp} XP`,
  checkedIn: "Bugün giriş yapıldı",
  checkins: (c: number) => `Bu sezon ${c} giriş`,
  claimAll: (k: number) => `${k} ödülü al`,
  nothingToClaim: "Bekleyen ödül yok",
  gold: "Altın Bilet",
  goldOwned: "Altın Bilet etkin",
  buyGold: (p: number) => `Altın Bilet al · ${n(p)} TIDE`,
  goldNote: "Her seviyede daha çok TIDE, 10. ve 20. seviyelerde NICS yadigârları. Zirveye ulaşınca kendini öder.",
  trackFree: "Ücretsiz",
  trackGold: "Altın",
  rewardFind: { rare: "nadir Buluntu", relic: "NICS yadigârı" } as Record<string, string>,
  missionsTitle: "Sezon görevleri",
  missions: {
    harvest: "Tarlalarını hasat et",
    haul: "Denizden av getir",
    comb: "Kıyıda yürü",
    dig: "Hazine avında kaz",
    travel: "Dünyayı gez",
    plot: "Kara arsası al",
    reserve: "Rezerv'e ürün sat",
    set: "Bir müze setini tamamla",
    treasure: "NICS'in bir hazinesini bul",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Tamam",
  go: "Git",
  leadersTitle: "Sezonun liderleri",
  noLeaders: "Sezon tablosuna katılmak için günlük giriş yap.",
  checkinToast: (xp: number) => `Günlük giriş: +${xp} XP`,
  passToast: "Altın Bilet etkin. Sezonun tadını çıkar!",
  claimToast: (k: number, tide: number) => `${k} ödül alındı: +${n(tide)} TIDE`,
  findToast: (k: number) => `ve müze kutun için ${k} Buluntu`,
  errors: {
    session: "Lütfen tekrar giriş yap.",
    done: "Bugünkü girişini zaten yaptın.",
    owned: "Bu sezon Altın Bilet sende zaten var.",
    insufficient: "Yeterli serbest TIDE yok.",
    nothing: "Henüz bekleyen ödül yok.",
    busy: "Bir saniye, tekrar dene.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Bir şeyler ters gitti.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } satisfies Record<SeasonError, string>,
};
