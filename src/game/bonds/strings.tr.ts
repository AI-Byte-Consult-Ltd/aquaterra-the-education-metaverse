import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
};

export const tr: BondStrings = {
  n,
  span,
  title: "Ofisler ve Tahviller",
  short: "Ofisler ve Tahviller",
  intro:
    "İnandığın semtlere destek ol. Tahville bir semte TIDE borç ver ve faiziyle geri al, ya da orada ofis aç ve semtin hayatından her gün kazan. Ofislerin ne kadar çok semti kapsarsa ağın o kadar güçlenir.",
  tabs: { bonds: "Semt tahvilleri", offices: "Ofisler" } as Record<string, string>,
  total: (v: number) => `Semtlere destek: ${n(v)} TIDE`,
  bondsIntro: (unit: number, max: number) =>
    `Tahviller ${n(unit)} TIDE'ın katları hâlinde alınır, aynı anda en fazla ${n(max)} TIDE. Para Rezerv'e gider ve semti kurar; vade sonunda faiziyle geri alırsın. Erken bozdurma yoktur.`,
  district: "Semt",
  amount: "Tutar, TIDE",
  term: "Vade",
  termOpt: (d: number, r: number) => `${d} gün · %${r}`,
  coupon: (v: number) => `faiz ${n(v)} TIDE`,
  buy: "Tahvil al",
  mine: "Tahvillerin",
  outstanding: (v: number, max: number) => `Tahvillerde ${n(v)} / ${n(max)} TIDE`,
  matures: (s: string) => `vadeye kalan: ${s}`,
  matured: "vadesi doldu",
  repaid: "ödendi",
  redeem: "Vadesi dolanları bozdur",
  coupons: (v: number) => `Kazanılan faiz: ${n(v)} TIDE`,
  backed: "En çok desteklenen semtler",
  officesIntro: (price: number, seats: number, base: number, pct: number, max: number, net: number, netMax: number, cap: number) =>
    `Bir ofis ${n(price)} TIDE; semt başına bir tane, her semtte ${seats} yer. Günde ${n(base)} TIDE, artı o semtteki tahvillerin günde %${pct} kadarından pay kazandırır (günde en fazla ${n(max)}). Ağındaki her ek semt tüm ofislerine +%${net} ekler (en fazla +%${netMax}). Gelir seni en fazla ${cap} gün bekler.`,
  myOffices: "Ofislerin",
  perDay: (v: number) => `${v.toFixed(2)} TIDE/gün`,
  pending: (v: number) => `${n(v)} hazır`,
  earned: (v: number) => `Ofislerin kazancı: ${n(v)} TIDE`,
  collect: "Topla",
  seats: (k: number, max: number) => `${k}/${max} yer`,
  open: (p: number) => `Ofis aç · ${n(p)}`,
  yours: "Senin ofisin",
  full: "Dolu",
  signIn: "Yatırım yapmak için giriş yap",
  toast: {
    bought: "Tahvil alındı. Semt sana teşekkür ediyor.",
    redeemed: (k: number, v: number) => `${k} tahvil ödendi: ${n(v)} TIDE`,
    opened: "Ofis açıldı. Semte hoş geldin!",
    collected: (v: number) => `${n(v)} TIDE toplandı`,
  },
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "Bulunamadı.",
    term: "7, 14 ya da 28 gün seç.",
    units: "100 TIDE'ın katı olsun.",
    limit: "Bu, tahvillerde tutabileceğinden fazla.",
    insufficient: "Yeterli serbest TIDE yok.",
    not_ready: "Henüz hazır bir şey yok.",
    owned: "Orada zaten bir ofisin var.",
    full: "O semtteki tüm yerler dolu.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<BondError, string>,
};
