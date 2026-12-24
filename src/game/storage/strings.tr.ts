import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const tr: StorageStrings = {
  n,
  tab: "Depo binası",
  intro: (free: number, fee: number, wh: number) =>
    `Depon ${n(free)} birimi ücretsiz saklar. Bunun üstü için şehir kira alır: yerini aşan her 1.000 birim için günde ${fee} TIDE. Her depo binası ${n(wh)} birim ekler. İhtiyacın olmayanı sat, gönder ya da inşaatta kullan.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} birim`,
  rent: (r: number) => (r > 0 ? `Şu anki kira: günde ${n(r)} TIDE` : "Kira yok: her şey sığıyor"),
  over: (u: number) => `Yerini ${n(u)} birim aşıyorsun`,
  warehouses: (k: number, max: number) => `Depo binaları: ${k} / ${max}`,
  build: (p: number) => `Depo binası yap · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `Şimdiye kadar ödenen kira: ${n(t)} TIDE${g > 0 ? ` + ${g.toFixed(1)} TIDE değerinde mal` : ""}`,
  shortNote: "Serbest TIDE kirayı karşılamazsa kalanı en büyük stokundaki mallar öder (Devlet deposuna gider).",
  goods: "Deponda",
  empty: "Depon boş.",
  signIn: "Deponu görmek için giriş yap",
  built: "Depo binası yapıldı: daha çok yer.",
  errors: {
    session: "Lütfen tekrar giriş yap.",
    limit: "İzin verilen en fazla depo binasına sahipsin.",
    insufficient: "Yeterli serbest TIDE yok.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<StorageError, string>,
};
