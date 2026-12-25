import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { languages } from "@/i18n/translations";
import { DEFAULT_WORLD, generateWorld } from "@/game/world/generator";
import { tileAt } from "@/game/world/tiles";
import { isPark, MONUMENTS, PARK, PARK_MID, PARK_PLOTS, inPark } from "./monuments";
import { monumentStrings } from "./monumentStrings";

describe("Expo Park", () => {
  it("lies on open water of its nine plots, no land under it", () => {
    const w = generateWorld(DEFAULT_WORLD);
    for (let y = PARK.y0; y <= PARK.y1; y++)
      for (let x = PARK.x0; x <= PARK.x1; x++) {
        const plot = w.plots[w.plotOf[tileAt(w.size, x, y)]];
        expect(plot?.water, `${x},${y}`).toBe(true);
        expect(PARK_PLOTS).toContain(plot.address);
      }
  });

  it("holds ten monuments that stand apart", () => {
    expect(MONUMENTS).toHaveLength(10);
    for (const a of MONUMENTS) {
      expect(inPark(PARK_MID.x + a.dx, PARK_MID.y + a.dy)).toBe(true);
      for (const b of MONUMENTS) if (a !== b) expect(Math.hypot(a.dx - b.dx, a.dy - b.dy)).toBeGreaterThan(4);
    }
  });

  it("sells the same monuments as the server", () => {
    const sql = readFileSync("server/founders/monuments.sql", "utf8");
    for (const m of MONUMENTS) expect(sql).toContain(`'mon_${m.id}'`);
  });

  it("is found by its name", () => {
    expect(isPark(" expo park ")).toBe(true);
    expect(isPark("Export")).toBe(false);
  });

  it("names every monument in every language, each name once", () => {
    for (const { code } of languages) {
      const t = monumentStrings(code);
      expect(new Set(MONUMENTS.map((m) => t.items[m.id][0])).size).toBe(10);
      if (code !== "en" && code !== "ru") expect(t.title).not.toBe(monumentStrings("en").title);
    }
  });
});
