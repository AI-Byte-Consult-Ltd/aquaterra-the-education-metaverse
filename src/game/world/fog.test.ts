import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld } from "./generator";
import { bridgeSite, fogLand, isFogDistrict, isFogPlot, setProjectsDone, veilOf } from "./fog";
import { landRegistry, NOT_FOR_SALE } from "../economy/pricing";
import { listDistricts } from "./districts";

describe("Terra Incognita", () => {
  const w = generateWorld(DEFAULT_WORLD);
  it("rises in the far west under a mist, with its own districts and plots", () => {
    const fogD = w.districts.filter((d) => isFogDistrict(w, d.id) && d.biome !== "signal");
    expect(fogD.length).toBe(6);
    const land = fogLand(w)!;
    expect(land.x1).toBeLessThan(64);
    expect(w.plots.filter((p) => w.districts[p.district]?.biome !== "signal" && isFogPlot(w, p)).length).toBeGreaterThan(100);
  });
  it("marks its plots in the land registry with the Bridge, so the sync sells them only once it is done", () => {
    const rows = landRegistry(w);
    expect(rows.length).toBe(w.plots.length);
    const key = (k: string | null) => (k === "signal" ? NOT_FOR_SALE : k);
    for (const r of rows) expect(r[5] ?? null).toBe(key(veilOf(w, w.plots[r[0]].district)));
    expect(rows.filter((r) => r[5] === "bridge").length).toBe(w.plots.filter((p) => w.districts[p.district]?.biome !== "signal" && isFogPlot(w, p)).length);
    expect(listDistricts(w).filter((d) => d.biome === "incognita").length).toBe(6);
  });
  it("opens by itself when the Bridge is done: no mist, plots charted, the bridge still stands", () => {
    const veiled = w.plots.filter((p) => w.districts[p.district]?.biome !== "signal" && isFogPlot(w, p)).length;
    const site = bridgeSite(w);
    expect(setProjectsDone(["bridge"])).toBe(true);
    expect(w.plots.filter((p) => w.districts[p.district]?.biome !== "signal" && isFogPlot(w, p)).length).toBe(0);
    expect(fogLand(w)).toBeNull();
    expect(bridgeSite(w)).toEqual(site);
    expect(veilOf(w, w.plots.find((p) => w.districts[p.district]?.biome === "incognita")!.district)).toBe("bridge");
    expect(setProjectsDone([])).toBe(true);
    expect(w.plots.filter((p) => w.districts[p.district]?.biome !== "signal" && isFogPlot(w, p)).length).toBe(veiled);
  });
  it("has a bridge site across the strait from the continent", () => {
    const b = bridgeSite(w)!;
    expect(b.from.x).toBeGreaterThan(b.to.x);
    expect(w.zone[b.from.y * w.size + b.from.x]).toBe(0);
    expect(isFogDistrict(w, w.district[b.to.y * w.size + b.to.x])).toBe(true);
  });
});
