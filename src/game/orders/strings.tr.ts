import type { OrderError } from "./api";
import type { OrderStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const tr: OrderStrings = {
  n,
  tide,
  title: "Şehir Siparişleri",
  short: "Siparişler",
  backToWorld: "Dünyaya dön",
  intro:
    "NICS AI her gün şehrin neye ihtiyacı olduğuna bakar ve sipariş yayınlar: şölen için ürün, köprü için tuğla, liman pazarı için balık. Depondan teslim et, şehir Rezerv'den daha çok ödesin. Siparişler, tamamlansın ya da tamamlanmasın, UTC gece yarısı biter.",
  nics: "NICS AI, şehir plancısı",
  today: "Bugünkü siparişler",
  none: "Bugün sipariş yok.",
  endsIn: (h: number, m: number) => `Yeni siparişler ${h} sa ${m} dk sonra`,
  projects: {
    feast: "Kurucular şöleni", canteen: "okul yemekhaneleri", foodbank: "şehir gıda bankası", festival: "hasat festivali",
    fishmarket: "liman balık pazarı", harbourfeast: "liman şöleni",
    bridge: "yeni bir köprü", school: "yeni bir okul", harbour: "liman çalışmaları", clinic: "yeni bir klinik", library: "şehir kütüphanesi", seawall: "deniz duvarı",
    foundry: "şehir dökümhanesi", roads: "yol onarımları", station: "yeni istasyon", workshop: "şehir atölyeleri",
  } as Record<string, string>,
  need: (q: number, good: string, project: string) => `${n(q)} ${good}: ${project} için`,
  pays: (r: number, p: number, pct: number) => `Birimine ${n(r)} TIDE öder (Rezerv ${n(p)}, +%${pct - 100})`,
  progress: (d: number, q: number, s: number) => `${n(d)} / ${n(q)} teslim edildi · ${n(s)} tedarikçi`,
  filled: "Tamamlandı. Teşekkürler!",
  youHave: (h: number) => `Sende ${n(h)} var`,
  deliver: (u: number, t: number) => `${n(u)} teslim et: ${tide(t)}`,
  howToGet: "Çiftlikte yetiştir, sanayide üret ya da pazardan al.",
  signIn: "Şehre teslimat yapmak için giriş yap.",
  rules: (share: number, cap: number, tax: number) =>
    `Bir sakin bir siparişin en fazla %${share} kadarını karşılar ve siparişlerden günde en fazla ${tide(cap)} kazanır. Ödeme AquaTerra Rezervi'nden gelir; %${tax} gelir vergisi Devlet Hazinesi'ne gider. Teslim edilen malları şehir kullanır.`,
  earned: (v: number, cap: number) => `Bugün siparişlerden kazanılan: ${tide(v)} / ${tide(cap)}`,
  past: "Son günler",
  pastRow: (o: number, f: number, u: number, t: number) => `${o} siparişten ${f} tanesi tamam · ${n(u)} birim · ${tide(t)} ödendi`,
  workforce: "İş gücü",
  workforceIntro: (base: number) =>
    `Evlerinde NPC sakinler yaşar, şirketlerinde ve çiftliklerinde çalışırlar. Yeterli insan varsa her şey tam hızda çalışır; kimse yoksa %${base} hızda.`,
  people: "Evlerindeki insanlar",
  jobs: "Şirketlerindeki ve çiftliklerindeki işler",
  output: "Üretim",
  outputNote: (pct: number, people: number, jobs: number) =>
    jobs === 0 ? "Henüz iş yok: bir şirket kur ya da tarla ek." : people >= jobs ? `Kadro tam: %${pct} hız.` : `${n(jobs - people)} işçi eksik: %${pct} hız. Büyümek için ev yap.`,
  homes: "Evler",
  noHomes: "Henüz ev yok. Bir kır evinde insanlar yaşar; gökdelende çok daha fazlası.",
  homeKind: (k: string, level: number) => (k === "tower" ? `Gökdelen, ${[0, 10, 30, 60][level] ?? 0} kat` : k === "starter" ? "Başlangıç evi" : "Kır evi"),
  peopleN: (v: number) => `${n(v)} kişi`,
  homeTable: (h: { starter: number; cottage: number; tower1: number; tower2: number; tower3: number }) =>
    `Başlangıç evinde ${h.starter}, kır evinde ${h.cottage}, gökdelende ${h.tower1} / ${h.tower2} / ${h.tower3} kişi yaşar (10 / 30 / 60 kat).`,
  jobTable: "Şirket başına iş",
  farmJobs: "Tarla", seaJobs: "Deniz çiftliği",
  city: (p: number, j: number) => `Şehir: ${n(p)} NPC sakin, ${n(j)} iş`,
  delivered: (u: number, t: number) => `${n(u)} teslim edildi: vergi öncesi ${tide(t)}.`,
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "Sipariş bulunamadı.",
    expired: "Bu siparişin süresi bitti.",
    filled: "Bu sipariş zaten tamamlandı.",
    share: "Bu siparişte kendi payını teslim ettin. Diğer sakinlere de bırak.",
    cap: "Şehir siparişlerinde bugünkü sınırına ulaştın.",
    nothing: "Deponda bundan yok.",
    units: "Birim sayısı yanlış.",
    too_little: "Ödeme için çok az.",
    action: "Bir şeyler ters gitti.",
    network: "Şehir ofisiyle bağlantı yok. Tekrar dene.",
  } satisfies Record<OrderError, string>,
};
