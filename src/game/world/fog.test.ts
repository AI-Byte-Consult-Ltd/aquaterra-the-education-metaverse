import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld } from "./generator";
import { bridgeSite, fogLand, isFogDistrict, isFogPlot } from "./fog";
import { landRegistry } from "../economy/pricing";
import { listDistricts } from "./districts";

describe("Terra Incognita", () => {
  const w = generateWorld(DEFAULT_WORLD);
  it("rises in the far west under a mist, with its own districts and plots", () => {
    const fogD = w.districts.filter((d) => isFogDistrict(w, d.id));
    expect(fogD.length).toBe(6);
    const land = fogLand(w)!;
    expect(land.x1).toBeLessThan(64);
    expect(w.plots.filter((p) => isFogPlot(w, p)).length).toBeGreaterThan(100);
  });
  it("keeps its plots off the land registry (not on sale) and off the server", () => {
    const ids = new Set(landRegistry(w).map((r) => r[0]));
    for (const p of w.plots) expect(ids.has(p.id)).toBe(!isFogPlot(w, p));
    expect(listDistricts(w).filter((d) => d.biome === "incognita").length).toBe(6); // the export script drops them
  });
  it("has a bridge site across the strait from the continent", () => {
    const b = bridgeSite(w)!;
    expect(b.from.x).toBeGreaterThan(b.to.x);
    expect(w.zone[b.from.y * w.size + b.from.x]).toBe(0);
    expect(isFogDistrict(w, w.district[b.to.y * w.size + b.to.x])).toBe(true);
  });
});
