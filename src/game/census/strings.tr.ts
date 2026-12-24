import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
};

export const tr: CensusStrings = {
  n,
  span,
  title: "Semt Sıralaması",
  short: "Semt Sıralaması",
  intro:
    "Hangi semt en canlı? Sahipli arsadaki her ev şehre sakin, her çiftlik ve işletme iş getirir. Nüfus sayımı sıralamayı her hafta kaydeder: birinci semtin ve en çok yükselen semtin arazi sahipleri Rezerv'den bir ödülü paylaşır.",
  census: (k: number) => `Nüfus sayımı #${k}`,
  nextIn: (s: string) => `Sonraki sayım: ${s} sonra`,
  prizes: (top: number, rising: number) => `🥇 Birinci semte ${n(top)} TIDE · 🚀 En büyük yükselişe ${n(rising)} TIDE`,
  lastAwards: "Son sayım",
  award: { top: "Birincilik", rising: "En büyük yükseliş" } as Record<string, string>,
  awardLine: (tide: number, owners: number) => `${owners} arazi sahibine ${n(tide)} TIDE`,
  youWon: (all: number, last: number) => `Sayımlardan ${n(all)} TIDE kazandın${last ? ` (son seferde ${n(last)})` : ""}`,
  people: "sakin",
  jobs: "iş",
  owners: "sahip",
  owned: (p: number, t: number) => `${n(t)} arsadan ${n(p)} tanesi sahipli`,
  mine: (k: number) => `Senin: ${k}`,
  levels: ["Sınır yerleşimi", "Köy", "Kasaba", "Şehir", "Metropol"],
  onlyMine: "Semtlerim",
  all: "Tüm semtler",
  empty: "Semtinin yükselmesine yardım et: ev yap, çiftlik ve işletme kur.",
  toMap: "Haritada arazi bul",
};
