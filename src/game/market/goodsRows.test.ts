import { describe, expect, it } from "vitest";
import { goodsRows } from "./goodsRows";

describe("average prices of goods", () => {
  it("takes the average of deals, else the city price, in the order of the market", () => {
    const crops = [
      { key: "wood", source: "industry" as const, price: 0.5 },
      { key: "rose", source: "farm" as const, price: 0.8 },
      { key: "pine", source: "season" as const, price: 1.62 },
    ];
    expect(goodsRows(crops, [{ key: "rose", avg: 1.25, units: 40 }], ["farm", "industry", "craft"])).toEqual([
      { section: "farm", rows: [{ key: "rose", price: 1.25, units: 40 }, { key: "pine", price: 1.62, units: 0 }] },
      { section: "industry", rows: [{ key: "wood", price: 0.5, units: 0 }] },
    ]);
  });
});
