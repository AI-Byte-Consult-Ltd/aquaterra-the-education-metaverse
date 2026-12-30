import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { pickOffer } from "./loginOffer";
import { shopRegistry } from "./strings";
import type { Deal } from "./useShop";

const deal = (d: Partial<Deal> & Pick<Deal, "id" | "kind">): Deal => ({ pictures: [], tide: 1, price: "€1", sku: "", pack: 1, ...d });
const all = [
  deal({ id: "starter", kind: "starter" }), deal({ id: "winter", kind: "winter" }), deal({ id: "t1", kind: "tide" }), deal({ id: "t2", kind: "tide" }), deal({ id: "t3", kind: "tide" }),
  deal({ id: "pagoda", kind: "wonder" }),
];

describe("shop", () => {
  it("speaks every language with its own words", () => {
    for (const k of ["wondersNote", "tideHead", "wonderHead", "later", "open", "once"] as const)
      expect(new Set(visibleLanguages.map((l) => shopRegistry[l.code]?.[k])).size, k).toBe(visibleLanguages.length);
  });
  it("offers in turn what is on sale", () => {
    expect([0, 1, 2, 3, 4].map((i) => pickOffer(all, i)?.id)).toEqual(["starter", "winter", "t2", "pagoda", "starter"]);
  });
  it("never offers what this resident can't buy now", () => {
    const gone = all.map((d) => (d.kind === "wonder" ? { ...d, held: true } : d.kind === "tide" ? { ...d, price: null } : d)).filter((d) => d.kind !== "starter");
    expect([0, 1, 2, 3].map((i) => pickOffer(gone, i)?.id)).toEqual(["winter", "winter", "winter", "winter"]);
    expect(pickOffer([], 0)).toBeNull();
  });
});
