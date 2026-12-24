import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { DECOR_KINDS } from "@/game/home/sprites";
import { decorStrings } from "@/game/decor/strings";
import { farmStrings } from "@/game/farm/strings";
import { DEFAULT_WORLD, KINDS, generateWorld } from "@/game/world/generator";
import { isFogTile } from "@/game/world/fog";
import { DISHES } from "./api";
import { tileAt } from "../world/tiles";
import { placeFinds } from "./place";
import { DISH_ICON, forageStrings } from "./strings";

const sql = readFileSync("server/forage/forage.sql", "utf8");
const world = generateWorld(DEFAULT_WORLD);

describe("finds on the map", () => {
  const homes = world.plots.filter((p, i) => i % 97 === 0 && !isFogTile(world, tileAt(world.size, p.anchor.x, p.anchor.y)));
  it("lie on forest ground, apart from each other, off the blocked plots", () => {
    for (const p of homes) {
      const spots = placeFinds(world, p.anchor.x, p.anchor.y, "2026-12-23", 6, (id, i) => { const a = world.plots[id].anchor; return i === tileAt(world.size, a.x, a.y) || id % 9 === 0; });
      expect(spots.length).toBe(6);
      for (const [k, s] of spots.entries()) {
        const i = s.y * world.size + s.x;
        expect(KINDS[world.kind[i]]).toBe("forest");
        expect(isFogTile(world, i)).toBe(false);
        expect(world.plotOf[i] >= 0 && world.plotOf[i] % 9 === 0).toBe(false);
        for (const o of spots.slice(0, k)) expect(Math.max(Math.abs(o.x - s.x), Math.abs(o.y - s.y))).toBeGreaterThanOrEqual(3);
      }
      // one walk, not a journey over the whole world
      expect(Math.max(...spots.map((s) => s.x)) - Math.min(...spots.map((s) => s.x))).toBeLessThanOrEqual(26);
    }
  }, 60_000);
  it("stay all day and move the next day", () => {
    const at = (day: string) => JSON.stringify(placeFinds(world, homes[0].anchor.x, homes[0].anchor.y, day, 6, () => false));
    expect(at("2026-12-23")).toBe(at("2026-12-23"));
    expect(at("2026-12-23")).not.toBe(at("2026-12-24"));
  });
});

describe("the kitchen", () => {
  it("knows every dish and ingredient of the server, in every language", () => {
    const rows = [...sql.matchAll(/^\s+\('([a-z]+)',\s+\d+, '(\{.*?\})',\s+'(\{.*?\})'\)/gm)];
    expect(rows.map((r) => r[1]).sort()).toEqual([...DISHES].sort());
    for (const { code } of visibleLanguages) {
      const t = forageStrings(code);
      const tf = farmStrings(code);
      if (code !== "en") expect(t.title).not.toBe(forageStrings("en").title);
      expect(decorStrings(code).items.kitchengarden).toBeTruthy();
      for (const [, key, finds, crops] of rows) {
        expect(t.dishes[key as keyof typeof t.dishes]).toBeTruthy();
        expect(DISH_ICON[key as keyof typeof DISH_ICON]).toBeTruthy();
        for (const f of Object.keys(JSON.parse(finds))) expect(t.finds[f as keyof typeof t.finds]).toBeTruthy();
        for (const c of Object.keys(JSON.parse(crops))) expect(tf.crops[c] && tf.icons[c]).toBeTruthy();
      }
    }
  });
  it("is routed, and the garden can be drawn", () => {
    const validate = readFileSync("server/farm/validate.js", "utf8");
    for (const a of ["forage", "gather", "cook", "dishkeep", "dishgive"]) expect(validate).toContain(`'${a}'`);
    expect(DECOR_KINDS as readonly string[]).toContain("kitchengarden");
  });
});
