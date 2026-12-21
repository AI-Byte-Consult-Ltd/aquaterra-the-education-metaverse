import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { plantAllPlan, type Crop, type FarmPlot } from "./api";
import { growthStrings } from "./growthStrings";
import { neighbourRows } from "./neighbours";

const crop = (over: Partial<Crop> = {}) => ({ key: "rose", group: "flowers", water: false, hours: 16, seedPerTile: 0.4, yieldPerTile: 1, price: 0.8, bid: null, ask: null, last: null, volume: 0, ...over }) as Crop;
const plot = (plotId: number, tiles: number, over: Partial<FarmPlot> = {}) => ({ plotId, tiles, address: "", district: "", water: false, block: null, field: null, ...over }) as FarmPlot;

describe("plant all", () => {
  const plots = [plot(1, 4), plot(2, 10), plot(3, 10), plot(4, 30, { water: true }), plot(5, 9, { block: "building" })];
  it("counts the free fields the crop fits, as the server does", () => {
    expect(plantAllPlan(crop(), plots, 100, 3)).toEqual({ fields: 3, cost: 10, fit: 3 });
  });
  it("goes as far as the money (test_growth.py: 6 TIDE pay for the two largest, then the small one is tried)", () => {
    expect(plantAllPlan(crop({ seedPerTile: 0.3 }), plots, 6, 3)).toEqual({ fields: 2, cost: 6, fit: 3 });
  });
  it("keeps the limit of rare crops", () => {
    expect(plantAllPlan(crop({ rare: true }), plots, 100, 2).fields).toBe(2);
  });
});

describe("neighbours", () => {
  it("lists plots that share a tile edge once, not across a corner or a row end", () => {
    // 3 x 3: 0 0 1 / 2 -1 1 / 2 3 3
    expect(neighbourRows({ size: 3, plotOf: Int32Array.from([0, 0, 1, 2, -1, 1, 2, 3, 3]) })).toEqual([[0, 1, 2], [1, 3], [2, 3]]);
  });
});

it("every language of the game has its own farm growth texts", () => {
  const en = growthStrings("en");
  for (const { code } of visibleLanguages) {
    if (code === "en") continue;
    expect(growthStrings(code).ordersNote, code).not.toBe(en.ordersNote);
  }
});
