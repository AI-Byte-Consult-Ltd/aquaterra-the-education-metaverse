import type { Rank, Tradition } from "./Arms";
import type { TitleError } from "./api";
import type { TitleStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");

export const tr: TitleStrings = {
  title: "Unvanlar ve armalar",
  about: "İsteyenler için bir onur",
  intro: "Unvan bir onurdur. Oy ya da gelir vermez. Ödediğin tutar Rezerv'e döner.",
  seen: "Başkaları seni böyle görür", preview: "Bu bir önizleme. Henüz bir unvanın yok.",
  yourName: "Adın",
  tradition: "Gelenek",
  field: "Zemin",
  charge: "Figür",
  colours: "Renkler",
  colour: (i: number) => ["Zemin", "Desen", "Figür"][i],
  ladder: "Bir unvan seç",
  matched: "Basamaklar her gelenekteki sıralarına göre eşleştirilmiştir. Fiyat her yerde aynıdır.",
  tide: (v: number) => `${n(v)} TIDE`,
  toRise: (v: number) => `Yükselmek için ${n(v)} TIDE`,
  yours: "Senin unvanın",
  passed: "Unvanının altında",
  onePerDistrict: "Her semte bir tane",
  duchyTaken: "Semtinin zaten bir dükü var",
  buy: "Bu unvanı al",
  ask: (title: string) => `Şu unvan alınsın mı: ${title}?`,
  askText: (cost: number, left: number) => `${n(cost)} TIDE ödersin, ${n(left)} kalır. TIDE iade edilmez. Armanı ve geleneğini istediğin zaman ücretsiz değiştirebilirsin.`,
  cancel: "Şimdi değil",
  short: (v: number) => `${n(v)} TIDE daha gerekiyor`,
  save: "Armayı kaydet",
  saved: "Arman kaydedildi.",
  welcome: (title: string) => `Artık unvanın: ${title}.`,
  signIn: "Unvan almak için giriş yap",
  roll: "Soylular listesi",
  empty: "Henüz kimsenin unvanı yok. Buradaki ilk ad seninki olabilir.",
  traditions: { europe: "Avrupa", china: "Çin", japan: "Japonya", vietnam: "Vietnam", india: "Hindistan", ottoman: "Osmanlı", arab: "Arap", java: "Cava", ethiopia: "Etiyopya" } as Record<Tradition, string>,
  /** The European names, for a man and for a woman. */
  ranks: { knight: ["Şövalye", "Dame"], baronet: ["Baronet", "Baronetes"], baron: ["Baron", "Barones"], viscount: ["Vikont", "Vikontes"], count: ["Kont", "Kontes"], marquis: ["Marki", "Markiz"], duke: ["Dük", "Düşes"] } as Record<Rank, [string, string]>,
  retry: "Tekrar dene",
  errors: {
    session: "Lütfen tekrar giriş yap.", name: "Önce profilinde vatandaş adını seç.", rank: "Bu unvan şu anda alınamaz.", price: "Fiyat değişti. Tekrar bak.",
    insufficient: "Yeterli serbest TIDE yok.", district: "Önce ev semtini seç.", taken: "Bu semtin zaten bir dükü var.", arms: "Bu arma kaydedilemiyor.",
    action: "Olmadı. Lütfen tekrar dene.", network: "Bağlantı yok. Lütfen tekrar dene.",
  } as Record<TitleError, string>,
};
