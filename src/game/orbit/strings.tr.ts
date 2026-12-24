import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const tr: OrbitStrings = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "Dünyaya dön",
  intro:
    "AquaTerra'nın üzerinde Güneş Sistemi döner. Gezegenlerinde, uydularında ve asteroitlerinde 10.000 maden hak sahası var: Milky Way Marvels. Hak sahanı Miras Limanı üzerinden eve getir ve her gün kaynağını çıkar. AquaTerra Rezervi çıkardıklarını Tide ile satın alır.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} hak sahası · ${n(owned)} tanesi eve getirildi · ${n(miners)} madenci`,
  notLoaded: "Gökyüzü haritaları hâlâ NFT kayıtlarından çiziliyor. Birkaç dakika sonra yine gel.",
  tapHint: "Uydularını ve hak sahalarını görmek için bir gezegene dokun.",
  sun: "Güneş",
  belt: "Asteroit Kuşağı",
  outer: "Dış Güneş Sistemi",
  bodies: (k: number) => `${n(k)} gök cismi`,
  claims: (k: number) => `${n(k)} hak sahası`,
  home: (k: number) => `${n(k)} evde`,
  rarity: (r: number) => ["", "Sıradan", "Sıra dışı", "Nadir", "Destansı", "Efsanevi", "Mitolojik"][r] ?? "",
  free: "Hâlâ zincirde",
  yours: "Senin",
  resources: "Kaynaklar",
  perUnit: (p: number) => `birim başına ${p} TIDE`,
  bring: "Bir hak sahasını eve getir",
  bringNote: "Milky Way Marvels NFT'n mi var? Miras Limanı'nda cüzdanını bağla ve takas et: burada aynı hak sahası olur.",
  mine: "Hak sahalarım",
  mineAll: "Hepsinde kazı yap",
  minedToday: "Bugün çıkarıldı",
  perDay: (u: number, res: string) => `günde ${n(u)} ${res}`,
  noClaims: "Henüz hak sahan yok.",
  hold: "Ambarım",
  holdEmpty: "Ambar boş. Doldurmak için hak sahalarında kazı yap.",
  sell: "Sat",
  worth: (v: number) => `değeri ${tide(v)}`,
  mined: (k: number) => `${n(k)} hak sahasında kazı yapıldı. Kaynaklar ambarında.`,
  sold: (units: number, res: string, t: number, tax: number) => `${n(units)} ${res} satıldı: ${tide(t)}. %${tax} gelir vergisi Devlet Hazinesi'ne gider.`,
  resets: (iso: string) => `Sonraki kazı: ${hoursTo(iso)}`,
  history: "Son etkinlikler",
  logMine: (u: number, res: string) => `${n(u)} ${res} çıkarıldı`,
  logSell: (u: number, res: string, t: number) => `${n(u)} ${res} satıldı: ${tide(t)}`,
  signIn: "Hak sahalarını görmek ve kazı yapmak için giriş yap.",
  soon: "Sırada: Skyport'tan keşif seferleri.",
  close: "Kapat",
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "Bu gök cismi haritalarda yok.",
    mined_today: "Bugün tüm hak sahalarında kazı yapıldı. Yarın yine gel.",
    no_claims: "Henüz hak sahan yok. Miras Limanı üzerinden bir tane getir.",
    nothing: "Ambarında bu kaynaktan yok.",
    units: "O kadar birimin yok.",
    too_little: "Satmak için çok az: bir tam TIDE etmez.",
    action: "Bir şeyler ters gitti.",
    network: "Bağlantı sorunu. İnternetini kontrol edip tekrar dene.",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} sa ${m} dk` : `${m} dk`;
}
