import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const tr: EstateStrings = {
  n,
  title: "Binalar ve Seviyeler",
  short: "Binalar",
  intro: (pct: number, max: number) =>
    `Binalarını seviye seviye yükselt. Her seviye, kır evinin ya da gökdelenin günlük gelirine +%${pct} ekler, en fazla ${max}. seviyeye kadar. Büyüyen semtler de kazandırır: Kasaba, Şehir ya da Metropol'deki binalar daha çok kazanır. Semtini evlerle ve şirketlerle doldur, oradaki herkes kazansın.`,
  levelName: ["Standart", "Yenilenmiş", "Konfor", "Premium", "Lüks", "İkonik"],
  districtName: ["Sınır bölgesi", "Yerleşim", "Kasaba", "Şehir", "Metropol"],
  kind: { cottage: "Kır evi", tower: "Gökdelen" } as Record<string, string>,
  floors: (f: number) => `${f} kat`,
  perDay: (v: number) => `günde ${v.toFixed(1)} TIDE`,
  base: (v: number) => `temel ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +%${b}` : name),
  pending: (v: number) => `${n(v)} TIDE bekliyor`,
  up: (p: number) => `Seviye atlat · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} yapı malzemesi${have > 0 ? ` (sende ${n(have)} var)` : ""}${depot && need > have ? `, kalanı Depo'dan, birimi ${depot.toFixed(2)} TIDE` : ""}`,
  max: "En üst seviye",
  notReady: "Hâlâ inşa ediliyor",
  none: "Henüz bitmiş binan yok. Önce arsana bir kır evi ya da gökdelen yap.",
  districts: "Bonus veren semtler",
  noDistricts: "Henüz hiçbir semt Kasaba değil. Evler ve şirketler semti büyütür.",
  bonusTable: (t: number, c: number, m: number) => `Kasaba +%${t} · Şehir +%${c} · Metropol +%${m}`,
  score: (s: number) => `puan ${n(s)}`,
  signIn: "Binalarını görmek için giriş yap",
  toast: { up: (l: string) => `Artık ${l}!` },
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_owner: "Bu arsa senin değil.",
    no_building: "Orada bina yok.",
    building: "Bitmesini bekle.",
    max_level: "Zaten en üst seviyede.",
    insufficient: "Yeterli serbest TIDE yok.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<EstateError, string>,
};
