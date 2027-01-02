import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { languages } from "@/i18n/translations";
import { DEFAULT_WORLD, generateWorld } from "@/game/world/generator";
import { tileAt } from "@/game/world/tiles";
import { HILLS, HILLS_MID, HILLS_TILES, inHills, isHill, isHills, monumentOfPack } from "./hills";
import { hillStrings } from "./hillStrings";
import land from "./hillsLand.json";
import { THING_KINDS } from "./hillsThings";
import { MONUMENTS, PARK_MID, inPark } from "./monuments";
import { monumentStrings } from "./monumentStrings";

describe("Expo Hills", () => {
  it("lies on land plots of its own, no part of Expo Park under it", () => {
    const w = generateWorld(DEFAULT_WORLD);
    for (const [x, y] of HILLS_TILES) {
      expect(w.plots[w.plotOf[tileAt(w.size, x, y)]]?.address, `${x},${y}`).toMatch(/^Expo Hills /);
      expect(inPark(x, y), `${x},${y}`).toBe(false);
      expect(inHills(x, y)).toBe(true);
    }
    expect(inHills(PARK_MID.x, PARK_MID.y)).toBe(false);
  });

  it("holds sixteen monuments, none of them in Expo Park", () => {
    expect(new Set(HILLS.map((m) => m.id)).size).toBe(16);
    for (const m of HILLS) expect(Math.hypot(PARK_MID.x + m.dx - HILLS_MID.x, PARK_MID.y + m.dy - HILLS_MID.y), m.id).toBeLessThan(45);
    for (const m of MONUMENTS) expect(isHill(m.id)).toBe(false);
  });

  it("has a picture for every side, by day and by night, and knows everything that stands there", () => {
    expect(land.views).toHaveLength(4);
    for (const r of [0, 1, 2, 3]) for (const t of ["day", "night"]) expect(existsSync(`public/expo-hills/${r}-${t}.webp`)).toBe(true);
    for (const t of land.things) expect(THING_KINDS[t[0]]).toBeTruthy();
  });

  it("knows which monument a pack of the exchange buys", () => {
    const sql = ["monuments", "hills"].map((f) => readFileSync(`server/founders/${f}.sql`, "utf8")).join("\n");
    const packs = [...sql.matchAll(/^ {2}\('(\w+)', (\d+), 'mon_/gm)];
    expect(packs).toHaveLength(26);
    for (const [, id, pack] of packs) expect(monumentOfPack(Number(pack)), pack).toBe(id);
    for (const other of [0, 1, 6, 10, 37]) expect(monumentOfPack(other)).toBeUndefined();
  });

  it("is found by its name", () => {
    expect(isHills(" expo hills ")).toBe(true);
    expect(isHills("Expo Park")).toBe(false);
  });

  it("names every monument in every language, each name once", () => {
    for (const { code } of languages) {
      const t = hillStrings(code), park = monumentStrings(code);
      const names = [...HILLS.map((m) => t.items[m.id][0]), ...MONUMENTS.map((m) => park.items[m.id][0])];
      expect(new Set(names).size, code).toBe(26);
      for (const m of HILLS) expect(t.items[m.id][1], `${code} ${m.id}`).toBeTruthy();
      // translated wherever the monuments of Expo Park are
      if (code !== "en" && park !== monumentStrings("en")) expect(t, code).not.toBe(hillStrings("en"));
    }
  });

});
