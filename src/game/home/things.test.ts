import { describe, expect, it } from "vitest";
import { DEFAULT_WORLD, generateWorld, kindName } from "@/game/world/generator";
import { hasHouse, type Built } from "@/game/world/buildings";
import { isCoastal, type Pier } from "@/game/build/piers";
import { convoys, homePlot, layoutThings, nftSprite, thingAt, type HomeInput, type NftThing } from "./things";
import { nftBuilding } from "@/game/world/buildings";
import { nextGoal, type GoalState } from "./goals";

const world = generateWorld(DEFAULT_WORLD);
const n = world.size;
const WATER = new Set(["deep", "ocean", "shallow", "lake", "river"]);
const coastal = world.plots.find((p) => isCoastal(world, p) && p.tiles.length >= 3)!;
const inland = world.plots.find((p) => !p.water && hasHouse(p) && !isCoastal(world, p) && p.tiles.length >= 3)!;
const tileOf = (x: number, y: number) => Math.floor(y) * n + Math.floor(x);

const base = (over: Partial<HomeInput> = {}): HomeInput => ({
  myPlots: [inland.id, coastal.id],
  built: new Map<number, Built>(),
  piers: new Map<number, Pier>(),
  vehicles: [],
  boats: [],
  decor: [],
  trips: [],
  runs: [],
  now: 1_000_000,
  gallery: [],
  ...over,
});

describe("home: what stands on plots", () => {
  it("home is the plot with my building, else my first land plot", () => {
    expect(homePlot(world, [coastal.id, inland.id], new Map())?.id).toBe(Math.min(coastal.id, inland.id));
    const built = new Map<number, Built>([[coastal.id, { kind: "cottage", level: 0, design: 1, readyAt: 0 }]]);
    expect(homePlot(world, [inland.id, coastal.id], built)?.id).toBe(coastal.id);
    expect(homePlot(world, [], built)).toBeNull();
  });

  it("decor stands on its own plot, each piece on a different spot", () => {
    const decor = [1, 2, 3].map((id) => ({ id, item: "palms", color: null, name: null, plotId: inland.id }));
    const things = layoutThings(world, base({ decor }));
    expect(things).toHaveLength(3);
    for (const t of things) expect(inland.tiles).toContain(tileOf(t.x, t.y));
    expect(new Set(things.map((t) => `${t.x},${t.y}`)).size).toBe(3);
  });

  it("vehicles park at home, boats lie on the water off my shore", () => {
    const built = new Map<number, Built>([[coastal.id, { kind: "cottage", level: 0, design: 1, readyAt: 0 }]]);
    const things = layoutThings(world, base({ built, vehicles: ["car", "scooter", "yacht"], boats: ["dinghy"] }));
    const car = things.find((t) => t.id === "v:car")!;
    expect(car.plotId).toBe(coastal.id);
    expect(coastal.tiles).toContain(tileOf(car.x, car.y));
    for (const id of ["b:dinghy", "b:yacht"]) {
      const b = things.find((t) => t.id === id)!;
      expect(b.group).toBe("boat");
      expect(WATER.has(kindName(world, tileOf(b.x, b.y)))).toBe(true);
    }
  });

  it("a boat on a trip sails out and back; a finished trip waits at home with the catch", () => {
    const trips = [{ boat: "dinghy", ground: "reef", started: 1000, ends: 2000 }];
    const t = layoutThings(world, base({ boats: ["dinghy"], trips, now: 1500 })).find((x) => x.id === "b:dinghy")!;
    expect(t.away?.kind).toBe("fish");
    expect(t.ready).toBe(false);
    expect(thingAt(t, 1500).out).toBe(true);
    expect(thingAt(t, 1000).x).toBeCloseTo(t.x);
    const done = layoutThings(world, base({ boats: ["dinghy"], trips, now: 2100 })).find((x) => x.id === "b:dinghy")!;
    expect(done.ready).toBe(true);
    expect(thingAt(done, 2100)).toMatchObject({ x: done.x, y: done.y, out: false });
  });

  it("a vehicle on a trade route drives towards its district", () => {
    const d = world.districts[3];
    const runs = [{ vehicle: "car", to: d.name, started: 0, ends: 100, done: false }];
    const t = layoutThings(world, base({ vehicles: ["car"], runs, now: 50 })).find((x) => x.id === "v:car")!;
    expect(t.away?.kind).toBe("route");
    const end = thingAt(t, 100);
    const last = t.away!.path[t.away!.path.length - 1];
    expect(end).toMatchObject({ x: last.x, y: last.y });
  });

  it("vehicles sent at once drive apart and queue at the end", () => {
    const d = world.districts[3];
    const kinds = ["scooter", "car", "truck"];
    const runs = kinds.map((vehicle, i) => ({ vehicle, to: d.name, started: i, ends: 200 + 50 * i, done: false }));
    const things = layoutThings(world, base({ vehicles: kinds, runs, now: 3 }));
    for (const now of [3, 100, 240, 400]) {
      const spots = [...convoys(things, now, 4).values()];
      expect(spots).toHaveLength(3);
      const keys = new Set(spots.map((p) => `${p.x.toFixed(1)}:${p.y.toFixed(1)}`));
      expect(keys.size).toBe(3);
    }
    // alone on the road: exactly where the clock says
    const car = things.find((t) => t.id === "v:car")!;
    const at = thingAt(car, 100);
    const alone = convoys([car], 100, 4).get("v:car")!;
    expect(alone.x).toBeCloseTo(at.x);
    expect(alone.y).toBeCloseTo(at.y);
  });

  it("arranged spots are kept, but only inside the plot", () => {
    const tile = inland.tiles[inland.tiles.length - 1];
    const x = (tile % n) + 0.5;
    const y = Math.floor(tile / n) + 0.5;
    const decor = [{ id: 7, item: "bench", color: null, name: null, plotId: inland.id }];
    const moved = layoutThings(world, base({ decor, arrangement: { "d:7": { plotId: inland.id, x, y } } }))[0];
    expect(moved).toMatchObject({ x, y });
    const away = layoutThings(world, base({ decor, arrangement: { "d:7": { plotId: inland.id, x: 0.5, y: 0.5 } } }))[0];
    expect(inland.tiles).toContain(tileOf(away.x, away.y));
  });

  it("the neighbours' decor shows on their plots, not as mine", () => {
    const other = world.plots.find((p) => !p.water && p.id !== inland.id && p.id !== coastal.id)!;
    const things = layoutThings(world, base({ gallery: [{ plotId: other.id, owner: "Ann", pieces: [{ item: "fountain", color: "teal", name: "Spring" }] }] }));
    expect(things).toHaveLength(1);
    expect(things[0]).toMatchObject({ mine: false, plotId: other.id, kind: "fountain", name: "Spring" });
  });
});

describe("next goal from NICS", () => {
  const s = (o: Partial<GoalState>): GoalState => ({ guest: false, plots: 1, buildings: 1, pending: 0, fields: 0, ripe: 0, things: [], storeUnits: 0, visitedToday: false, ...o });
  const thing = (o: object) => ({ id: "x", kind: "dinghy", group: "boat" as const, plotId: 1, x: 0, y: 0, mine: true, ...o });
  it("one step at a time, in the order a newcomer meets them", () => {
    expect(nextGoal(s({ guest: true }))).toBe("settle");
    expect(nextGoal(s({ plots: 0 }))).toBe("plot");
    expect(nextGoal(s({ buildings: 0 }))).toBe("farm");
    expect(nextGoal(s({ buildings: 0, fields: 1 }))).toBe("house");
    // the paid home of the Starter Pack comes before everything else
    expect(nextGoal(s({ buildings: 0, freeHome: true, pending: 5 }))).toBe("house");
    expect(nextGoal(s({}))).toBe("decor");
    expect(nextGoal(s({ things: [thing({ group: "decor", kind: "flag" })] }))).toBe("vehicle");
    const decorCar = [thing({ id: "d", group: "decor", kind: "flag" }), thing({ id: "v", group: "vehicle", kind: "car" })];
    expect(nextGoal(s({ things: decorCar }))).toBe("boat");
    expect(nextGoal(s({ things: [...decorCar, thing({})] }))).toBe("fish");
    const fishing = thing({ away: { kind: "fish", path: [], started: 0, ends: 1, to: "reef", mode: "boat" } });
    expect(nextGoal(s({ things: [...decorCar, fishing] }))).toBe("visit");
    expect(nextGoal(s({ things: [...decorCar, fishing], visitedToday: true }))).toBe("quests");
  });
  it("what waits comes first", () => {
    const ready = thing({ ready: true, away: { kind: "fish", path: [], started: 0, ends: 1, to: "reef", mode: "boat" } });
    expect(nextGoal(s({ buildings: 0, things: [ready] }))).toBe("haul");
    expect(nextGoal(s({ pending: 5 }))).toBe("income");
    expect(nextGoal(s({ buildings: 0, fields: 2, ripe: 1 }))).toBe("reap");
  });
});

describe("Crypto.com NFTs in the world", () => {
  const nft = (edition: string, kind: NftThing["kind"], name: string, plotId: number | null = null): NftThing =>
    ({ edition, asset: "a" + edition, index: 1, copies: 10, name, kind, plotId, cover: null });
  it("vehicles park at home, boats moor, decor stands on its plot; each copy is its own thing", () => {
    const things = layoutThings(world, base({ nft: [
      nft("1", "vehicle", "Into the Metaverse: Red Speedster"), nft("2", "vehicle", "Into the Metaverse: Red Speedster"),
      nft("3", "boat", "Into the Metaverse: Luxury Yacht"), nft("4", "decor", "Into the Metaverse: Swimming Pool", inland.id), nft("5", "decor", "Garden Bench"),
    ] }));
    const ids = things.map((t) => t.id).sort();
    expect(ids).toEqual(["n:1", "n:2", "n:3", "n:4"]);
    const home = homePlot(world, [inland.id, coastal.id], new Map())!;
    for (const t of things.filter((x) => x.group === "vehicle")) expect(t.plotId).toBe(home.id);
    const boat = things.find((t) => t.id === "n:3")!;
    expect(boat.kind).toBe("yacht");
    expect(WATER.has(kindName(world, tileOf(boat.x, boat.y)))).toBe(true);
    const pool = things.find((t) => t.id === "n:4")!;
    expect(pool.kind).toBe("fountain");
    expect(inland.tiles).toContain(tileOf(pool.x, pool.y));
    expect(pool.nft?.copies).toBe(10);
  });
  it("sprites and buildings are read from the name, the same item looks the same", () => {
    expect(nftSprite({ kind: "vehicle", name: "Tow Master Truck" })).toBe("truck");
    expect(nftSprite({ kind: "vehicle", name: "Private Jet" })).toBe("jet");
    const a = nftBuilding(world, inland, { asset: "x1", name: "Into the Metaverse: Shade House", kind: "home" });
    const b = nftBuilding(world, inland, { asset: "x1", name: "Into the Metaverse: Shade House", kind: "home" });
    expect(a.cottage?.form).toBe(b.cottage?.form);
    expect(a.cottage?.material).toMatch(/white|graphite|concrete/);
    expect(nftBuilding(world, inland, { asset: "x2", name: "Grand Hotel", kind: "business" }).style.id).toBe("loft");
    expect(nftBuilding(world, inland, { asset: "x3", name: "Japanese Temple", kind: "landmark" }).style.id).toBe("pagoda");
  });
});
