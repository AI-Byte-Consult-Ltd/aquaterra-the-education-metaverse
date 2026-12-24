import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
};

export const tr: GarageStrings = {
  n,
  span,
  title: "Garaj ve Rotalar",
  short: "Garaj ve Rotalar",
  intro:
    "Kendi tekerleklerin, yelkenlerin ve kanatların. Deponda duran malları başka semtlere götür ve uzaklık primiyle sat, ya da bugünkü yarışa katıl ve ödül havuzunu kazan.",
  tabs: { garage: "Garaj", routes: "Ticaret rotaları", race: "Yarış" } as Record<string, string>,
  vehicle: { scooter: "Scooter", car: "Spor araba", truck: "Kamyon", yacht: "Yat", jet: "Özel jet", sleigh: "Kızak" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v: number) => `${n(v)} kare/sa`,
  hold: (v: number) => `kapasite ${n(v)} birim`,
  noRace: "yarışmaz",
  buy: (p: number) => `Satın al · ${n(p)} TIDE`,
  owned: "Garajında",
  routesIntro: (base: number, per: number, max: number, wanted: number) =>
    `Deponda duran malları yükle ve bulunduğun yerden başka bir semte götür. Orada Rezerv fiyatı +%${base}, ayrıca her ${per} karede %1 (en fazla +%${max}) ve semtin bugün istediği mallar için +%${wanted} ile satılır.`,
  from: (d: string) => `Nereden: ${d}`,
  needVehicle: "Önce garajdan bir araç al.",
  emptyStore: "Depon boş. Bir çiftlikte hasat yap ya da denizden av getir.",
  pickVehicle: "Araç",
  pickGood: "Mallar",
  pickUnits: "Birim",
  pickTo: "Varış yeri",
  wanted: "bugün aranıyor",
  premium: (p: number) => `+%${p}`,
  estimate: (v: number, h: number) => `≈ varışta ${v.toFixed(2)} TIDE · ${h.toFixed(1)} sa`,
  go: "Gönder",
  runs: "Yolda",
  arrives: (s: string) => `varışa ${s}`,
  arrived: "vardı",
  sold: (v: number) => `${n(v)} TIDE'a satıldı`,
  unload: "Boşalt ve sat",
  today: (k: number, max: number) => `bugün ${k}/${max} sefer`,
  earned: (v: number) => `Rotalardan kazanılan: ${n(v)} TIDE`,
  raceIntro: (fee: number, bonus: number) =>
    `Günde bir yarış. Araçlarından birini ${n(fee)} TIDE ile yarışa sok; yarış gün bitince (UTC) koşulur. Hız önemlidir, şans da. Ödüller: havuzun %60 / %25 / %15'i, kazanana Rezerv'den ayrıca ${n(bonus)} TIDE.`,
  pool: (v: number) => `Ödül havuzu: ${n(v)} TIDE`,
  startsIn: (s: string) => `Yarışa ${s}`,
  enter: (k: string) => `Katıl: ${k}`,
  entered: (k: string) => `Yarıştığın araç: ${k}`,
  runners: "Başlangıç çizgisinde",
  noRunners: "Henüz kimse katılmadı. İlk sen ol.",
  last: (d: string) => `Son yarış · ${d}`,
  won: (v: number) => `Yarışlardan kazanılan: ${n(v)} TIDE`,
  signIn: "Sürmek için giriş yap",
  toast: {
    bought: "Araç garajında.",
    started: (h: number) => `Yolda · ${h.toFixed(1)} sa`,
    delivered: (k: number, v: number) => `${k} teslimat satıldı: ${n(v)} TIDE`,
    entered: "Başlangıç çizgisindesin. Bol şans!",
  },
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "Bulunamadı.",
    owned: "Bu sende zaten var.",
    insufficient: "Yeterli serbest TIDE yok.",
    no_vehicle: "Önce o araca ihtiyacın var.",
    busy: "O araç yolda.",
    limit: "Bugün başka sefer yapılamaz.",
    units: "Kaç birim?",
    hold: "Bu kapasiteye sığmıyor.",
    nothing: "Deponda yeterli mal yok.",
    not_ready: "Henüz bir şey varmadı.",
    no_race: "Jetler yarışmaz.",
    entered: "Bugünkü yarışa zaten katıldın.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<GarageError, string>,
};
