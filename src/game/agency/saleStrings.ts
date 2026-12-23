import type { Language } from "@/i18n/translations";

const n = (v: number) => v.toLocaleString("en");

/** Words for selling a plot on the plot itself; the rest comes from agencyStrings. */
const en = {
  sign: "FOR SALE",
  forSale: "For sale",
  sell: "Sell this plot",
  hint: "A sign with your price will stand on the plot. It stays yours until someone buys it.",
  withDecor: (v: number) => `Sell with the decorations (${n(v)})`,
  decorOut: "Without this the decorations go back to your storeroom.",
  decorIn: (v: number) => `With decorations: ${n(v)}`,
  house: "The house is sold with the land.",
  duty: (v: number) => `Includes a deal duty of ${n(v)} TIDE.`,
  short: (v: number) => `You need ${n(v)} more free TIDE.`,
  sure: "Buy now?",
  yes: "Yes, buy",
  no: "Not now",
  /** On the Decor page. */
  residents: "Sold by residents",
  none: "Nobody sells decorations now.",
  sellPiece: "Sell",
  stay: "Tide you get for decorations stays in the world: it buys everything the world sells, but it cannot be sent or withdrawn.",
};
export type SaleStrings = typeof en;

const packs: Partial<Record<Language, SaleStrings>> = { en };
export const saleStrings = (language: Language): SaleStrings => packs[language] ?? en;
