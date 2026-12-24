import type { StoreError } from "./storeBilling";
import type { PackStrings } from "./packs";

const n = (v: number) => v.toLocaleString("en");
const used = (store: string, web: string) => ({ store: (e: StoreError) => (e === "starter_used" ? store : null), web });

export const tr: PackStrings = {
  offerTitle: "Arazine bir ev kondur",
  offerText: (t) => `Başlangıç Paketi sana arsan için bir ev ve sonrası için ${n(t)} TIDE verir. Sakin başına bir tane.`,
  home: "+ arsan için bir ev",
  once: "Sakin başına bir tane",
  homeReady: "Evin seni bekliyor. Arsana kur, parası zaten ödendi.",
  buildHome: "Evimi kur",
  homeFree: "Ücretsiz: Başlangıç Paketi'ndeki ev",
  winterTitle: "Kış Paketi",
  winterItems: "+ arsan için karlı köknar ve ışıklı kemer",
  winterUntil: (d) => `Sakin başına bir tane · son gün ${d}`,
  winterReady: "Karlı köknarın ve ışıklı kemerin deponda.",
  toDecor: "Yerleştir",
  winterUsed: used("Kış Paketi sende zaten var. Sakin başına bir tanedir; Google bu ödemeyi 3 gün içinde iade eder.", "Kış Paketi sende zaten var."),
};
