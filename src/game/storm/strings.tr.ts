import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
};

export const tr: StormStrings = {
  n,
  span,
  title: "Fırtına Nöbeti",
  short: "Fırtına Nöbeti",
  intro: (days: number) =>
    `Her ${days} günde bir okyanustan fırtına gelir. Bütün şehir birlikte hazırlanır: kum torbaları, deniz duvarları, tam ışıkta deniz fenerleri. Fırtına geçince Rezerv herkese verdiğini geri öder, şehir dayandıysa daha fazlasını.`,
  heading: (name: string) => `${name} Fırtınası`,
  heads: (d: string) => `yönü: ${d}`,
  passesIn: (s: string) => `geçmesine ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} puan`,
  helpers: (k: number) => `${k} yardımcı`,
  held: "Hedefe ulaşıldı: şehir dayanıyor!",
  help: "Nasıl yardım edebilirsin",
  shift: "Vardiyada çalış",
  shiftDone: "Bugünkü vardiya tamam. Yarın yine gel.",
  shiftNote: "Ücretsiz, günde bir kez.",
  give: "Mal gönder",
  giveNote: "Deponda olanlardan. Rezerv fiyatının her TIDE'ı için 1 puan; mallar Devlet stokuna gider.",
  fund: "Savunma fonu",
  fundNote: "Devlet Hazinesi'ne TIDE, her TIDE için 1 puan.",
  emptyStore: "Depon boş.",
  units: "Birim",
  amount: "TIDE",
  send: "Gönder",
  points: (v: number) => `+${n(v)} puan`,
  rewards: "Ödüller",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `Verdiğin, şehrin ilerlemesi oranında (en fazla %100) Rezerv'den geri gelir.`,
    `Vardiyalar aynı şekilde puan başına ${n(tide)} TIDE öder.`,
    `Hedefe ulaşılırsa: üstüne +%${n(pct)}, en çok yardım eden üç kişiye ayrıca ${top.map(n).join(" / ")} TIDE.`,
    `Yaptığın hiçbir şey zarar görmez. Kaçırılan hedef yalnızca daha küçük ödül demektir.`,
  ],
  you: (p: number) => `Bu fırtınadaki yardımın: ${n(p)} puan`,
  earned: (v: number) => `Fırtınalardan kazanılan: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `Son fırtına ${name}: ${n(p)} puan, #${place}, ${n(tide)} TIDE`,
  top: "En çok yardım edenler",
  noTop: "Henüz kimse yardım etmedi. İlk sen ol.",
  past: "Geçmiş fırtınalar",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "dayanıldı",
  missedShort: "kısmen dayanıldı",
  paid: (v: number) => `${n(v)} TIDE ödendi`,
  weathered: (k: number) => `Atlatılan fırtına: ${k}`,
  signIn: "Yardım etmek için giriş yap",
  toast: { added: (p: number) => `Şehir için +${n(p)} puan` },
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "Bulunamadı.",
    insufficient: "Yeterli serbest TIDE yok.",
    units: "Kaç tane?",
    nothing: "Deponda yeterli mal yok.",
    shift_done: "Bugün zaten bir vardiya çalıştın.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<StormError, string>,
};
