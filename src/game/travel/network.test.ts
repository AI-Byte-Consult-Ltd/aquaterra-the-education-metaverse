import { describe, expect, it } from "vitest";
import { ISLE_NAME } from "../world/signalIsle";
import { DEFAULT_WORLD, generateWorld } from "../world/generator";
import { BRIDGE_ENDS, bridgeSpan, buildNetwork, DEFAULT_FARES, districtCentre, fare, planTrips, reachable, tilePath, travelTax } from "./network";
import { bridgeSite } from "../world/fog";
import { tileAt } from "../world/tiles";

const world = generateWorld(DEFAULT_WORLD);
const net = buildNetwork(world);

describe("transport network", () => {
  it("reaches every district from First Light City", () => {
    expect(reachable(net.routes, 0).size).toBe(world.districts.length);
  });

  it("has the stations and airports of the map, and harbours on the islands", () => {
    expect(net.hubs.filter((h) => h.kind === "station")).toHaveLength(world.stations.length);
    expect(net.hubs.filter((h) => h.kind === "airport")).toHaveLength(world.airports.length);
    for (const e of world.expansions.filter((x) => x.name !== ISLE_NAME)) expect(net.hubs.some((h) => h.kind === "port" && e.districts.includes(h.district))).toBe(true);
    expect(new Set(net.hubs.map((h) => h.id)).size).toBe(net.hubs.length);
  });

  it("keeps the ids of hubs and routes stable (the server stores them)", () => {
    expect(net.hubs.slice(0, 7).map((h) => h.id)).toEqual(["station:0", "station:30", "station:15", "station:16", "station:3", "airport:3", "airport:17"]);
    expect(net.routes.filter((r) => r.mode === "plane").map((r) => [r.a, r.b])).toEqual(expect.arrayContaining([[3, 17], [3, 46], [17, 46]]));
    for (const r of net.routes) expect(r.a).toBeLessThan(r.b);
  });

  it("islands of new lands are reached by ferry only", () => {
    const isles = world.expansions[1].districts;
    const inbound = net.routes.filter((r) => isles.includes(r.a) !== isles.includes(r.b));
    expect(inbound.length).toBeGreaterThan(0);
    expect(inbound.every((r) => r.mode === "ferry")).toBe(true);
  });

  it("flies to the island airport and back, from Skyport and Icefjord", () => {
    const aero = world.airports[2].district;
    for (const from of [3, 17]) {
      expect(planTrips(net.routes, from, aero).some((p) => p.legs.length === 1 && p.legs[0].mode === "plane")).toBe(true);
      expect(planTrips(net.routes, aero, from).some((p) => p.legs.length === 1 && p.legs[0].mode === "plane")).toBe(true);
    }
  });

  it("plans the cheapest and the fastest trip", () => {
    const plans = planTrips(net.routes, 0, 40);
    expect(plans.length).toBeGreaterThan(0);
    const last = plans[0].legs[plans[0].legs.length - 1];
    expect(last.to).toBe(40);
    expect(plans[0].fare).toBe(plans[0].legs.reduce((s, l) => s + l.fare, 0));
    expect(planTrips(net.routes, 5, 5)[0].legs).toHaveLength(0);
  });

  it("charges fares and the travel tax like the server", () => {
    expect(fare("walk", 500)).toBe(0);
    expect(fare("car", 43)).toBe(2 + 3);
    expect(fare("plane", 202)).toBe(30 + 30);
    expect(travelTax(5, 10)).toBe(1);
    expect(travelTax(60, 10)).toBe(6);
    expect(travelTax(5, 50)).toBe(3);
    expect(travelTax(5, 0)).toBe(0);
  });
});

describe("the Bridge to Terra Incognita", () => {
  const { a, b } = BRIDGE_ENDS;
  const road = net.routes.find((r) => r.mode === "car" && r.a === a && r.b === b)!;

  it("is a road between the districts where the bridge stands", () => {
    const site = bridgeSite(world)!;
    expect(world.district[site.from.y * world.size + site.from.x]).toBe(a);
    expect(world.district[site.to.y * world.size + site.to.x]).toBe(b);
    // server/roads/bridge.sql writes the same length
    expect(road.dist).toBe(103);
  });

  it("leads the car over the bridge, shore to shore", () => {
    const [p, q] = [districtCentre(world, a), districtCentre(world, b)];
    const path = tilePath(world, "car", tileAt(world.size, p.x, p.y), tileAt(world.size, q.x, q.y))!;
    const span = bridgeSpan(world);
    const site = bridgeSite(world)!;
    expect(path.filter((i) => span.has(i))).toHaveLength(site.from.x - site.to.x + 1);
  });

  it("adds the toll to the fare of the crossing only", () => {
    const fares = { ...DEFAULT_FARES, bridge_base: 10 };
    const trip = (from: number, to: number) => planTrips([road, { mode: "car", a: 2, b: 3, dist: 100 }], from, to, fares)[0];
    expect(trip(a, b).fare).toBe(fare("car", road.dist) + 10);
    expect(trip(b, 2).legs.map((l) => l.fare)).toEqual([20, 10]);
  });
});
