import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { buildNetwork, isleAt, isleEnds, tilePath } from "../travel/network";
import { landRegistry, NOT_FOR_SALE } from "../economy/pricing";
import { EXPANSIONS } from "./expansions";
import { isFogDistrict, setProjectsDone } from "./fog";
import { DEFAULT_WORLD, generateWorld, KINDS } from "./generator";
import { ISLE_BRIDGE, ISLE_NAME, isleTiles, SIGNAL, TOWER_AT } from "./signalIsle";
import { onDisk, tileAt } from "./tiles";

const w = generateWorld(DEFAULT_WORLD), n = w.size;
const before = generateWorld({ ...DEFAULT_WORLD, lands: EXPANSIONS.length - 1 });
const isle = w.districts.find((d) => d.biome === SIGNAL)!;
const plots = w.plots.filter((p) => p.district === isle.id);

describe("Signal Isle", () => {
  afterAll(() => void setProjectsDone([]));

  it("turns the water under it into land and moves nothing else", () => {
    expect(isle.id).toBe(w.districts.length - 1);
    expect(plots.length).toBe(321);
    expect(plots.every((p) => !p.water && p.address.startsWith(`${ISLE_NAME} `) && w.plotOf[tileAt(n, p.anchor.x, p.anchor.y)] === p.id)).toBe(true);
    for (const p of before.plots) {
      const q = w.plots[p.id];
      if (q.district !== isle.id) expect([q.address, q.water]).toEqual([p.address, p.water]);
      else expect(p.water).toBe(true);
    }
    for (const t of isleTiles()) {
      expect(onDisk(n, t.x, t.y)).toBe(true);
      expect(KINDS[w.kind[tileAt(n, t.x, t.y)]]).toBe(t.kind);
    }
  });

  it("has mountains, cliffs, woods, beaches and water, and level ground for its tower", () => {
    const share = (k: string) => isleTiles().filter((t) => t.kind === k).length / isleTiles().length;
    for (const k of ["forest", "mountain", "beach"]) expect(share(k), k).toBeGreaterThan(0.05);
    for (const k of ["peak", "lake", "river", "hill"]) expect(share(k), k).toBeGreaterThan(0.005);
    expect(Math.max(...isleTiles().map((t) => t.z))).toBeGreaterThan(180);
    const near = isleTiles().filter((t) => Math.hypot(t.x - TOWER_AT.x, t.y - TOWER_AT.y) < 4);
    expect(new Set(near.map((t) => t.z)).size).toBeLessThanOrEqual(2);
  });

  it("is never for sale by itself", () => {
    const rows = landRegistry(w);
    expect(plots.every((p) => rows[p.id][5] === NOT_FOR_SALE)).toBe(true);
    expect(NOT_FOR_SALE).not.toBe(SIGNAL);
  });

  it("is reached over its bridge alone", () => {
    const routes = buildNetwork(w).routes.filter((r) => r.a === isle.id || r.b === isle.id);
    const ends = isleEnds(w)!;
    expect(w.districts[ends.a].name).toBe("Goldgrass Plains");
    expect(routes.map((r) => [r.mode, r.a, r.b])).toEqual([["car", ends.a, isle.id]]);
    const { from, to } = ISLE_BRIDGE;
    expect(w.zone[tileAt(n, from.x, from.y)]).toBe(0);
    expect(w.district[tileAt(n, to.x, to.y)]).toBe(isle.id);
    for (let x = to.x + 1; x < from.x; x++) expect(w.height[tileAt(n, x, from.y)]).toBeLessThan(0);
    // one piece of land, also where it leaves the charted square
    expect(isleAt(w, TOWER_AT.x, TOWER_AT.y)).toBe(isleAt(w, to.x, to.y));
    expect(tilePath(w, "walk", tileAt(n, to.x, to.y), tileAt(n, TOWER_AT.x, TOWER_AT.y))).not.toBeNull();
  });

  it("loses its cloud with its own project, not with the other bridge", () => {
    setProjectsDone(["bridge"]);
    expect(isFogDistrict(w, isle.id)).toBe(true);
    setProjectsDone(["bridge", SIGNAL]);
    expect(isFogDistrict(w, isle.id)).toBe(false);
  });

  it("the server takes the same plots off sale and the same road", () => {
    const sql = readFileSync("server/projects/isle.sql", "utf8");
    const ids = sql.match(/ARRAY\[([\d,\s]+)\]/)![1].split(",").map(Number);
    expect(ids).toEqual(plots.map((p) => p.id).sort((a, b) => a - b));
    const e = isleEnds(w)!;
    expect(sql).toContain(`NOT (r.a = ${e.a} AND r.b = ${e.b})`);
  });
});
