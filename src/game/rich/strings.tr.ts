import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const tr: RichStrings = {
  tide,
  title: "En zengin sakinler",
  intro:
    "AquaTerra World'ün tüm sakinleri, Tide cinsinden net varlığa göre sıralı. Doğrudan şehrin defterinden: buradaki hiçbir şey tahmin değildir.",
  formula: "Net varlık = cüzdandaki TIDE + ödenen fiyatıyla arazi + binalara yatırılan para + satın alınan ulaşım (istasyonlar, limanlar, havalimanları, yollar) + banka mevduatı − açık banka borcu.",
  rank: "#",
  resident: "Sakin",
  worth: "Net varlık",
  tide_: "TIDE",
  land: "Arazi",
  buildings: "Binalar",
  bank: "Banka",
  unnamed: "Adsız sakin",
  founder: "Kurucu",
  plots: (k: number) => `${n(k)} arsa`,
  houses: (k: number) => `${n(k)} bina`,
  debt: (v: number) => `borç ${tide(v)}`,
  transport: (v: number, n: number) => `ulaşım ${tide(v)} · ${n} hat`,
  deposit: (v: number) => `mevduat ${tide(v)}`,
  total: (k: number) => `mülkü olan ${n(k)} sakin`,
  updated: (at: string) => `Güncellendi: ${new Date(at).toLocaleString("tr", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Henüz kimsenin bir şeyi yok. İlk sen ol.",
  error: "Defter şu anda yanıt vermiyor. Bir dakika sonra tekrar dene.",
  retry: "Tekrar dene",
  join: "Sakin ol",
  join2: "E-postanla kaydol, 1.000 TIDE al ve ilk arsanı satın al.",
  world: "Dünyayı aç",
  back: "Dünyaya dön",
};
