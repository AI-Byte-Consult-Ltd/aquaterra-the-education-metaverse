/**
 * Writes public/world/travel.json before each build: the transport network of
 * the world map (stations, airports, harbours, routes), each town centre and
 * each plot's anchor tile. The travel server ("[66 PUBLIC] AquaTerra Travel")
 * loads it from the live site, so new lands get their transport by themselves.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DEFAULT_WORLD, generateWorld } from "../src/game/world/generator";
import { veilOf } from "../src/game/world/fog";
import { buildNetwork, districtCentre, isleAt } from "../src/game/travel/network";
import { rainbowLinks } from "../src/game/rainbowland/travel";

const world = generateWorld(DEFAULT_WORLD);
const net = rainbowLinks(world, buildNetwork(world));
// Terra Incognita (fog): its hubs, routes, centres and anchors go under "veiled", by the city project
// that charts it; the travel sync adds them only once that project is done
const veilD = (d: number) => (d >= 0 && world.districts[d] ? veilOf(world, d) : null);
const hubRow = (h: (typeof net.hubs)[number]) => [h.id, h.kind, h.district, h.name, h.x, h.y, world.districts[h.district] ? isleAt(world, h.x, h.y) : null];
const centreRow = (id: number) => {
  const c = districtCentre(world, id);
  return [id, c.x, c.y, isleAt(world, c.x, c.y)];
};
const anchorRow = (p: (typeof world.plots)[number]) => [p.id, p.anchor.x, p.anchor.y, isleAt(world, p.anchor.x, p.anchor.y)];
const routeRow = (r: (typeof net.routes)[number]) => [r.mode, r.a, r.b, r.dist];
const routeVeil = (r: (typeof net.routes)[number]) => veilD(r.a) ?? veilD(r.b);
const keys = [...new Set(world.districts.map((d) => veilD(d.id)).filter((k): k is string => !!k))];
const veiled = Object.fromEntries(keys.map((k) => [k, {
  hubs: net.hubs.filter((h) => veilD(h.district) === k).map(hubRow),
  routes: net.routes.filter((r) => routeVeil(r) === k).map(routeRow),
  centres: world.districts.filter((d) => veilD(d.id) === k).map((d) => centreRow(d.id)),
  anchors: world.plots.filter((p) => veilD(p.district) === k).map(anchorRow),
}]));
const out = resolve(process.argv[2] ?? "public", "world");
mkdirSync(out, { recursive: true });
writeFileSync(
  resolve(out, "travel.json"),
  JSON.stringify({
    version: 1,
    // the last number of hubs, centres and anchors is the piece of land the point stands on (isleAt):
    // the server lets a resident walk only within one, and calls a boat across water. null: off this map.
    hubs: net.hubs.filter((h) => !veilD(h.district)).map(hubRow),
    routes: net.routes.filter((r) => !routeVeil(r)).map(routeRow),
    centres: (world.districts.filter((d) => !veilD(d.id)).map((d) => centreRow(d.id)) as unknown[]).concat(net.extraCentres),
    anchors: world.plots.filter((p) => !veilD(p.district)).map(anchorRow),
    veiled,
  }),
);
console.log(`travel.json: ${net.hubs.length} hubs, ${net.routes.length} routes; veiled ${keys.map((k) => `${k}: ${veiled[k].hubs.length} hubs, ${veiled[k].routes.length} routes, ${veiled[k].anchors.length} anchors`).join("; ")}`);
