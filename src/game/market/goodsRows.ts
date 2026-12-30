import type { Crop } from "@/game/farm/api";
import type { GoodAverage } from "./LandPrices";

/** units: how many were sold between residents in 30 days; 0 means the price is the one the city pays. */
export interface GoodRow { key: string; price: number; units: number }

/** Goods by part of the market, each with its average, or with the city price when nobody traded it. */
export function goodsRows(crops: Pick<Crop, "key" | "source" | "price">[], averages: GoodAverage[], order: string[]): { section: string; rows: GoodRow[] }[] {
  const avg = new Map(averages.map((a) => [a.key, a]));
  // a holiday crop out of its season is still sold with the harvest
  const part = (c: Pick<Crop, "source">) => (c.source === "season" ? "farm" : c.source ?? "farm");
  return order
    .map((section) => ({
      section,
      rows: crops.filter((c) => part(c) === section).map((c) => {
        const a = avg.get(c.key);
        return { key: c.key, price: a?.avg ?? c.price, units: a?.units ?? 0 };
      }),
    }))
    .filter((s) => s.rows.length > 0);
}
