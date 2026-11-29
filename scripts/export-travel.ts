/**
 * Writes public/world/travel.json before each build: the transport network of
 * the world map (stations, airports, harbours, routes), each town centre and
 * each plot's anchor tile. The travel server ("[66 PUBLIC] AquaTerra Travel")
 * loads it from the live site, so new lands get their transport by themselves.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DEFAULT_WORLD, generateWorld } from "../src/game/world/generator";
import { isFogDistrict, isFogPlot } from "../src/game/world/fog";
import { buildNetwork, districtCentre, isleAt } from "../src/game/travel/network";
import { rainbowLinks } from "../src/game/rainbowland/travel";

const world = generateWorld(DEFAULT_WORLD);
const net = rainbowLinks(world, buildNetwork(world));
const hubs = net.hubs.filter((h) => !isFogDistrict(world, h.district));
const keep = new Set(world.districts.filter((d) => !isFogDistrict(world, d.id)).map((d) => d.id).concat(net.extraCentres.map((c) => c[0] as number)));
const out = resolve(process.argv[2] ?? "public", "world");
mkdirSync(out, { recursive: true });
writeFileSync(
  resolve(out, "travel.json"),
  JSON.stringify({
    version: 1,
    // the last number of hubs, centres and anchors is the piece of land the point stands on (isleAt):
    // the server lets a resident walk only within one, and calls a boat across water. null: off this map.
    // Terra Incognita (fog) is left out until it is charted
    hubs: hubs.map((h) => [h.id, h.kind, h.district, h.name, h.x, h.y, world.districts[h.district] ? isleAt(world, h.x, h.y) : null]),
    routes: net.routes.filter((r) => keep.has(r.a) && keep.has(r.b)).map((r) => [r.mode, r.a, r.b, r.dist]),
    centres: world.districts.filter((d) => !isFogDistrict(world, d.id)).map((d) => {
      const c = districtCentre(world, d.id);
      return [d.id, c.x, c.y, isleAt(world, c.x, c.y)];
    }).concat(net.extraCentres),
    anchors: world.plots.filter((p) => !isFogPlot(world, p)).map((p) => [p.id, p.anchor.x, p.anchor.y, isleAt(world, p.anchor.x, p.anchor.y)]),
  }),
);
console.log(`travel.json: ${net.hubs.length} hubs, ${net.routes.length} routes`);
