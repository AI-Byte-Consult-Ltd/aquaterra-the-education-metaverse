import type { GrowthStrings } from "./growthStrings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const tr: GrowthStrings = {
  all: "Hepsini ek",
  allNote: "Boş tarlalarının hepsine tek ürün, en büyükten başlayarak.",
  allButton: (fields: number, cost: number) => `${n(fields)} tarlayı ek: ${tide(cost)}`,
  plant: (cost: number, units: number) => `Ek · ${tide(cost)} → ${n(units)}`,
  yields: (units: number) => `hasat ${n(units)}`,
  allDone: (fields: number, cost: number, skipped: number) =>
    `${n(fields)} tarla ekildi: ${tide(cost)}.` + (skipped > 0 ? ` Boş kalan: ${n(skipped)}.` : ""),
  noMoney: "Tohumlar için yeterli serbest Tide yok.",
  rare: "Nadir",
  rareNote: (now: number, max: number) => `Nadir ürünler daha pahalıdır ve daha çok kazandırır. Yetiştirdiğin: ${n(now)} / ${n(max)}.`,
  bonus: (pct: number) => `+%${pct} hasat: yandaki tarlalarınla tek çiftlik`,
  bonusNote: (pct: number, max: number) => `Birbirine değen tarlalar tek çiftliktir: her ek tarla için +%${pct} hasat, en fazla +%${max}.`,
  nextDoor: "Çiftliğinin yanındaki boş arazi",
  tiles: (t: number) => `${n(t)} kare`,
  orders: "Hasat siparişleri",
  ordersNote: "Her gün arazinin büyüklüğüne göre yeni siparişler. Rezerv'den daha çok öderler.",
  noOrders: "Tüm siparişler tamam. Yenileri yarın gelir.",
  orderLine: (have: number, qty: number) => `Ambarda ${n(have)} / ${n(qty)}`,
  hoursLeft: (h: number) => `${n(h)} sa kaldı`,
  deliver: (reward: number) => `Teslim et: ${tide(reward)}`,
  delivered: (reward: number) => `Sipariş tamam: ${tide(reward)}, gelir vergisi düşülür.`,
  staff: (people: number, jobs: number, pct: number) => `İşçiler: ${n(jobs)} iş için ${n(people)} kişi. Hasadın %${pct} kadarını topluyorsun.`,
  staffHint: "Daha çok işçi için bir ev yap",
};
