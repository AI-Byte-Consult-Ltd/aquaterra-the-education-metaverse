import type { AwayStrings } from "./strings";

export const tr: AwayStrings = {
  title: "Sen yokken",
  hours: (v: number) => `Saat: ${v}`,
  days: (v: number) => `Gün: ${v}`,
  settled: (v: string) => `${v} yeni komşun oldu`,
  built: (v: string) => `${v} yakınına bir ev yaptı`,
  tower: (v: string) => `${v} yakınına bir gökdelen yaptı`,
  see: "Git ve gör",
  more: (v: number) => `Yakındaki diğer yeni komşular: ${v}`,
  passed: "Kabul edildi",
  rejected: "Reddedildi",
  votes: (yes: number, no: number) => `Evet: ${yes}, hayır: ${no}`,
  prices: "Hasat fiyatları",
  ready: (v: number) => `Olgun tarlalar: ${v}`,
  harvest: "Hasat et",
  go: "Dünyama dön",
};
