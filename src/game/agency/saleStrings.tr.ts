import type { SaleStrings } from "./saleStrings";

const n = (v: number) => v.toLocaleString("en");

export const tr: SaleStrings = {
  sign: "SATILIK",
  forSale: "Satılık",
  sell: "Bu arsayı sat",
  hint: "Arsada fiyatını gösteren bir tabela duracak. Biri satın alana kadar arsa senin kalır.",
  withDecor: (v: number) => `Süslerle birlikte sat (${n(v)})`,
  decorOut: "Bunu seçmezsen süsler depona geri döner.",
  decorIn: (v: number) => `Süsler dahil: ${n(v)}`,
  house: "Ev, arsayla birlikte satılır.",
  duty: (v: number) => `${n(v)} TIDE işlem harcı dahildir.`,
  short: (v: number) => `${n(v)} serbest TIDE daha gerekiyor.`,
  sure: "Şimdi satın alınsın mı?",
  yes: "Evet, satın al",
  no: "Şimdi değil",
  /** On the Decor page. */
  residents: "Sakinlerin sattıkları",
  none: "Şu anda kimse süs satmıyor.",
  sellPiece: "Sat",
  stay: "Süslerden kazandığın Tide dünyada kalır: dünyanın sattığı her şeyi alır ama gönderilemez ya da çekilemez.",
};
