import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { farmStrings } from "@/game/farm/strings";
import { generateWorld, DEFAULT_WORLD } from "@/game/world/generator";
import { GOODS } from "./goods";
import { landKind } from "./land";
import { placePicture } from "./places";

describe("pictures", () => {
  it("has one for every good of the market", () => {
    const drawnAsThings = ["car", "boat"];
    expect(Object.keys(farmStrings("en").crops).filter((k) => !GOODS[k] && !drawnAsThings.includes(k))).toEqual([]);
  });
  it("has one for every place of the menu", () => {
    const city = readFileSync("src/pages/City.tsx", "utf8");
    const menu = city.slice(city.indexOf("<WorldMenu"), city.indexOf("</header>"));
    const places = [...menu.matchAll(/to: "(\/[^"]+)"/g)].map((m) => m[1]);
    expect(places.length).toBeGreaterThan(40);
    expect(places.filter((p) => placePicture(p) === "place:other")).toEqual([]);
  });
  it("shows every district as the land it stands on", () => {
    for (const d of generateWorld(DEFAULT_WORLD).districts) expect(landKind(d.name), d.name).toBe(d.biome);
  });
});
