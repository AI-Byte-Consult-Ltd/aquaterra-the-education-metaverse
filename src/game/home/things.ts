/**
 * "Your home": where the things a resident owns stand on the map. Vehicles from the garage park at
 * the home plot, boats (and the yacht) moor at the resident's pier or shore, decor stands on the
 * plot it was placed on. Boats out fishing and vehicles on a trade route are drawn on their way.
 *
 * Pure layout: data from the garage, sea and decor offices in, points in world tiles out
 * (x, y: tile corner = integer, so a tile's middle is x + 0.5). Residents may move things
 * around their plot (arrange mode); those spots are kept on this device.
 */
import type { Plot, World } from "@/game/world/generator";
import { tileAt, tileX, tileY } from "@/game/world/tiles";
import type { Built } from "@/game/world/buildings";
import { hasHouse } from "@/game/world/buildings";
import { pierSite, pierTiles, type Pier } from "@/game/build/piers";
import { districtCentre, isWater, tilePath, type Mode } from "@/game/travel/network";
import { BOAT_KINDS } from "./sprites";

export type ThingGroup = "vehicle" | "boat" | "decor";

export interface Away {
  kind: "fish" | "route";
  /** Path in world tiles (tile middles). */
  path: { x: number; y: number }[];
  started: number;
  ends: number;
  /** Where it goes: a fishing ground key or a district name. */
  to: string;
  /** Travel mode for the drawing of a vehicle on its way. */
  mode: Mode;
}

export interface Thing {
  /** Golden lighthouse: its number (src/game/hundred). */
  n?: number;
  /** v:car, b:dinghy, d:12 (decor piece id), o:<plot>:<k> (a neighbour's decor). */
  id: string;
  kind: string;
  group: ThingGroup;
  plotId: number;
  x: number;
  y: number;
  mine: boolean;
  color?: string | null;
  name?: string | null;
  away?: Away;
  /** A haul or a delivery waits to be brought in. */
  ready?: boolean;
  /** A boat lies at a pier (not just off the shore). */
  atPier?: boolean;
  /** A copy of a Crypto.com NFT (server/nft): its picture and copy number. */
  nft?: { edition: string; asset: string; index: number; copies: number; cover: string | null };
}

/** A Crypto.com NFT copy that is not a building: a vehicle, a boat or a decor piece (decor only when placed). */
export interface NftThing { edition: string; asset: string; index: number; copies: number; name: string; kind: "vehicle" | "boat" | "decor"; plotId: number | null; cover: string | null }

const has = (name: string, words: string) => new RegExp(`\\b(${words})\\b`, "i").test(name);
/** The drawing used for an NFT thing, from its name. */
export function nftSprite(t: Pick<NftThing, "kind" | "name">): string {
  const n = t.name;
  if (t.kind === "vehicle") {
    if (has(n, "plane|jet|starship|rocket|helicopter|shuttle|ufo")) return "jet";
    if (has(n, "truck|van|minivan|tractor|harvester|pickup|tow master|fuel voyager|carrinha|bus")) return "truck";
    if (has(n, "scooter|bike|motorbike|motorcycle|quad|hoverboard")) return "scooter";
    return "car";
  }
  if (t.kind === "boat") {
    if (has(n, "yacht|cruiser|catamaran")) return "yacht";
    if (has(n, "trawler|fishing|ship")) return "trawler";
    if (has(n, "submarine|explorer")) return "explorer";
    return "dinghy";
  }
  if (has(n, "fountain|waterfall|pool|pond")) return "fountain";
  if (has(n, "palm|tree|garden|plant|flower")) return "palms";
  if (has(n, "statue|sculpture|bust|chess")) return "statue";
  if (has(n, "lamp|lantern|light|radio|solar")) return "lanterns";
  if (has(n, "bench|chair|sofa|table|cooler")) return "bench";
  if (has(n, "flag|banner")) return "flag";
  if (has(n, "gazebo|pavilion|tent")) return "gazebo";
  return "sculpture";
}

export interface Spot {
  plotId: number;
  x: number;
  y: number;
}
export type Arrangement = Record<string, Spot>;

/** The decor of the 100 Founders of 2027. */
const LIGHT = "goldlight";

export interface HomeInput {
  /** The wall of the 100 Founders: whose lighthouse stands where. */
  lights?: { n: number; name: string; plotId: number | null; decorId: number | null }[];
  myPlots: number[];
  built: Map<number, Built>;
  piers: Map<number, Pier>;
  vehicles: string[];
  boats: string[];
  decor: { id: number; item: string; color: string | null; name: string | null; plotId: number | null }[];
  trips: { boat: string; ground: string; started: number; ends: number }[];
  runs: { vehicle: string; to: string; started: number; ends: number; done: boolean }[];
  /** Server clock, epoch seconds. */
  now: number;
  /** Decorated plots of other residents (public gallery of the decor office). */
  gallery: { plotId: number; owner: string; pieces: { item: string; color: string | null; name: string | null }[] }[];
  arrangement?: Arrangement;
  /** My Crypto.com NFT vehicles, boats and decor (server/nft). */
  nft?: NftThing[];
  /** Other residents' placed NFT decor, from the public NFT map. */
  nftGallery?: { plotId: number; edition: string; asset: string; index: number; copies: number; name: string; cover: string | null }[];
  colorHex?: (c: string | null) => string | null;
}

const isBoat = (k: string) => (BOAT_KINDS as readonly string[]).includes(k);

/** The plot a resident calls home: a land plot with a building of theirs, else their first land plot, else any. */
export function homePlot(world: World, myPlots: number[], built: Map<number, Built>): Plot | null {
  const plots = myPlots.map((id) => world.plots[id]).filter(Boolean).sort((a, b) => a.id - b.id);
  const land = plots.filter((p) => !p.water && (!p.ground || hasHouse(p)));
  return (
    land.find((p) => { const b = built.get(p.id); return b && b.kind !== "empty"; }) ??
    land.find((p) => hasHouse(p)) ??
    land[0] ??
    plots[0] ??
    null
  );
}

/**
 * Free spots on a plot, best first: tiles away from the house first (four places on each),
 * then the front corner of the house tile. Spots never repeat.
 */
export function plotSpots(world: World, plot: Plot): Spot[] {
  const n = world.size;
  const anchor = tileAt(n, plot.anchor.x, plot.anchor.y);
  const out: Spot[] = [];
  // beside the monuments things stand on the free ground alone
  const tiles = [...(plot.ground ?? plot.tiles)].filter((t) => !isWater(world.kind[t]) || plot.water);
  if (!tiles.length && plot.ground) return out;
  const others = tiles.filter((t) => t !== anchor);
  others.sort((a, b) => dist(a, anchor, n) - dist(b, anchor, n) || a - b);
  for (const t of others) {
    const x = tileX(n, t);
    const y = tileY(n, t);
    for (const [ox, oy] of [[0.3, 0.3], [0.72, 0.72], [0.72, 0.3], [0.3, 0.72]]) out.push({ plotId: plot.id, x: x + ox, y: y + oy });
  }
  if (tiles.includes(anchor) || !others.length) {
    const x = plot.anchor.x;
    const y = plot.anchor.y;
    for (const [ox, oy] of [[0.86, 0.86], [0.86, 0.5], [0.5, 0.86], [0.14, 0.86], [0.86, 0.14]]) out.push({ plotId: plot.id, x: x + ox, y: y + oy });
  }
  return out;
}
const dist = (a: number, b: number, n: number) => Math.hypot(tileX(n, a) - tileX(n, b), tileY(n, a) - tileY(n, b));

/** Where boats lie: alongside the deck of a pier, else on the water just off the shore. Also the way out to sea. */
export function mooring(world: World, plot: Plot, pier: Pier | null): { spots: Spot[]; out: { dx: number; dy: number }; mouth: { x: number; y: number } } | null {
  const n = world.size;
  const site = pierSite(world, plot);
  if (site) {
    const deck = pier ? pierTiles(world, plot, pier.level) : [];
    const sx = tileX(n, site.shore);
    const sy = tileY(n, site.shore);
    const spots: Spot[] = [];
    // along each side of the deck, from the head back to the shore
    const tiles = deck.length ? [...deck].reverse().map((d) => d.tile) : [tileAt(n, sx + site.dx, sy + site.dy)];
    for (const t of tiles) {
      const x = tileX(n, t);
      const y = tileY(n, t);
      for (const s of [1, -1]) {
        const px = x + 0.5 + site.dy * s * 0.55;
        const py = y + 0.5 + site.dx * s * 0.55;
        const side = tileAt(n, Math.floor(px), Math.floor(py));
        if (side < 0 || !isWater(world.kind[side])) continue;
        spots.push({ plotId: plot.id, x: px, y: py });
      }
      if (!deck.length) spots.push({ plotId: plot.id, x: x + 0.5, y: y + 0.5 });
    }
    const last = tiles[0];
    const mx = tileX(n, last);
    return { spots, out: { dx: site.dx, dy: site.dy }, mouth: { x: mx + 0.5, y: tileY(n, last) + 0.5 } };
  }
  if (plot.water) {
    const spots = plotSpots(world, plot);
    // out to sea: away from the nearest land
    return { spots, out: { dx: 1, dy: 0 }, mouth: { x: spots[0]?.x ?? plot.anchor.x, y: spots[0]?.y ?? plot.anchor.y } };
  }
  return null;
}

/** The fishing run: out of the harbour along the open water, as far as 10 tiles. */
export function seaPath(world: World, from: { x: number; y: number }, out: { dx: number; dy: number }) {
  const n = world.size;
  const pts = [{ x: from.x, y: from.y }];
  let x = from.x;
  let y = from.y;
  for (let k = 0; k < 10; k++) {
    const nx = x + out.dx;
    const ny = y + out.dy;
    const t = tileAt(n, Math.floor(nx), Math.floor(ny));
    if (t < 0 || !isWater(world.kind[t])) break;
    x = nx;
    y = ny;
  }
  // a little bend, so it looks like steering, not a ruler
  pts.push({ x: from.x + (x - from.x) * 0.5 + out.dy * 0.8, y: from.y + (y - from.y) * 0.5 + out.dx * 0.8 });
  pts.push({ x, y });
  return pts;
}

const pathCache = new Map<string, { x: number; y: number }[] | null>();
/** A road (or water) path between two tiles, cached; a straight line if no path is found. */
export function routePath(world: World, mode: Mode, from: number, to: number) {
  const key = `${mode}:${from}:${to}`;
  if (!pathCache.has(key)) {
    const tiles = mode === "plane" ? null : tilePath(world, mode, from, to, 4000);
    const n = world.size;
    pathCache.set(key, tiles ? tiles.filter((_, k) => k % 2 === 0 || k === tiles.length - 1).map((t) => ({ x: tileX(n, t) + 0.5, y: tileY(n, t) + 0.5 })) : null);
  }
  const p = pathCache.get(key);
  if (p) return p;
  const n = world.size;
  return [
    { x: (from % n) + 0.5, y: Math.floor(from / n) + 0.5 },
    { x: (to % n) + 0.5, y: Math.floor(to / n) + 0.5 },
  ];
}

const plate = (l: { n: number; name: string }) => `#${l.n} · ${l.name}`;

/** Everything that stands on plots, mine and the neighbours' decor. */
export function layoutThings(world: World, h: HomeInput): Thing[] {
  const out: Thing[] = [];
  const hex = h.colorHex ?? ((c: string | null) => c);
  const mine = new Set(h.myPlots);
  const home = homePlot(world, h.myPlots, h.built);
  const used = new Set<string>();
  const key = (s: Spot) => `${s.plotId}:${s.x.toFixed(2)}:${s.y.toFixed(2)}`;
  const spotsOf = new Map<number, Spot[]>();
  const nextSpot = (plotId: number): Spot | null => {
    let list = spotsOf.get(plotId);
    if (!list) spotsOf.set(plotId, (list = plotSpots(world, world.plots[plotId])));
    for (const s of list) if (!used.has(key(s))) return take(s);
    // a full plot: stand a little apart around the last spot
    const last = list[list.length - 1];
    if (!last) return null;
    const k = used.size;
    return take({ plotId, x: last.x - 0.12 * (k % 4), y: last.y - 0.12 * Math.floor(k / 4) });
  };
  const take = (s: Spot) => {
    used.add(key(s));
    return s;
  };
  const arranged = (id: string, ok: (s: Spot) => boolean) => {
    const s = h.arrangement?.[id];
    if (s && ok(s)) return take(s);
    return null;
  };
  const onLand = (plotId: number) => (s: Spot) => s.plotId === plotId && inPlot(world, s);

  // decor stands on its own plot
  for (const d of h.decor) {
    if (d.plotId === null || !mine.has(d.plotId) || !world.plots[d.plotId]) continue;
    const id = `d:${d.id}`;
    const s = arranged(id, onLand(d.plotId)) ?? nextSpot(d.plotId);
    const l = d.item === LIGHT ? h.lights?.find((q) => q.decorId === d.id) : undefined;
    if (s) out.push({ id, kind: d.item, group: "decor", plotId: d.plotId, x: s.x, y: s.y, mine: true, color: hex(d.color), name: l ? plate(l) : d.name, n: l?.n });
  }
  const nftOf = (x: NftThing) => ({ edition: x.edition, asset: x.asset, index: x.index, copies: x.copies, cover: x.cover });
  for (const d of h.nft ?? []) {
    if (d.kind !== "decor" || d.plotId === null || !mine.has(d.plotId) || !world.plots[d.plotId]) continue;
    const id = `n:${d.edition}`;
    const s = arranged(id, onLand(d.plotId)) ?? nextSpot(d.plotId);
    if (s) out.push({ id, kind: nftSprite(d), group: "decor", plotId: d.plotId, x: s.x, y: s.y, mine: true, name: d.name, nft: nftOf(d) });
  }
  // vehicles park at home
  if (home) {
    for (const v of h.nft ?? []) {
      if (v.kind !== "vehicle") continue;
      const id = `n:${v.edition}`;
      const s = arranged(id, onLand(home.id)) ?? nextSpot(home.id);
      if (s) out.push({ id, kind: nftSprite(v), group: "vehicle", plotId: home.id, x: s.x, y: s.y, mine: true, name: v.name, nft: nftOf(v) });
    }
    const homeTile = tileAt(world.size, home.anchor.x, home.anchor.y);
    for (const v of h.vehicles) {
      if (isBoat(v)) continue;
      const id = `v:${v}`;
      const s = arranged(id, onLand(home.id)) ?? nextSpot(home.id);
      if (!s) continue;
      const t: Thing = { id, kind: v, group: "vehicle", plotId: home.id, x: s.x, y: s.y, mine: true };
      const run = h.runs.find((r) => r.vehicle === v && !r.done);
      const d = run ? world.districts.find((x) => x.name === run.to) : undefined;
      if (run && d) {
        const c = districtCentre(world, d.id);
        const mode: Mode = v === "jet" ? "plane" : "car";
        t.away = { kind: "route", path: routePath(world, mode, homeTile, tileAt(world.size, c.x, c.y)), started: run.started, ends: run.ends, to: run.to, mode };
        t.ready = h.now >= run.ends;
      }
      out.push(t);
    }
  }
  // boats moor at the best harbour of mine: a finished pier, else a shore, else a water plot
  const boats = [...h.boats, ...h.vehicles.filter(isBoat)];
  const nftBoats = (h.nft ?? []).filter((b) => b.kind === "boat");
  if (boats.length || nftBoats.length) {
    const plots = h.myPlots.map((id) => world.plots[id]).filter(Boolean);
    const withPier = plots.filter((p) => { const pr = h.piers.get(p.id); return pr && pr.readyAt <= h.now; });
    const order = [...withPier, ...(home ? [home] : []), ...plots.filter((p) => !p.water && (!p.ground || hasHouse(p))), ...plots.filter((p) => p.water)];
    let harbour: { plot: Plot; m: NonNullable<ReturnType<typeof mooring>> } | null = null;
    for (const p of order) {
      const pr = h.piers.get(p.id);
      const m = mooring(world, p, pr && pr.readyAt <= h.now ? pr : null);
      if (m && m.spots.length) {
        harbour = { plot: p, m };
        break;
      }
    }
    if (harbour) {
      const { plot, m } = harbour;
      boats.forEach((b, k) => {
        const id = `b:${b}`;
        const base = m.spots[k % m.spots.length];
        const s = { plotId: plot.id, x: base.x - m.out.dy * 0.3 * Math.floor(k / m.spots.length), y: base.y - m.out.dx * 0.3 * Math.floor(k / m.spots.length) };
        const pr = h.piers.get(plot.id);
        const t: Thing = { id, kind: b, group: "boat", plotId: plot.id, x: s.x, y: s.y, mine: true, atPier: !!pr && pr.readyAt <= h.now };
        const trip = h.trips.find((x) => x.boat === b);
        if (trip) {
          t.away = { kind: "fish", path: seaPath(world, { x: s.x, y: s.y }, m.out), started: trip.started, ends: trip.ends, to: trip.ground, mode: "boat" };
          t.ready = h.now >= trip.ends;
        }
        const run = h.runs.find((r) => r.vehicle === b && !r.done);
        const d = run ? world.districts.find((x) => x.name === run.to) : undefined;
        if (run && d) {
          const c = districtCentre(world, d.id);
          const from = Math.floor(s.y) * world.size + Math.floor(s.x);
          t.away = { kind: "route", path: routePath(world, "boat", from, tileAt(world.size, c.x, c.y)), started: run.started, ends: run.ends, to: run.to, mode: "boat" };
          t.ready = h.now >= run.ends;
        }
        out.push(t);
      });
      nftBoats.forEach((b, j) => {
        const k = boats.length + j;
        const base = m.spots[k % m.spots.length];
        const row = Math.floor(k / m.spots.length);
        const pr = h.piers.get(plot.id);
        out.push({ id: `n:${b.edition}`, kind: nftSprite(b), group: "boat", plotId: plot.id, x: base.x - m.out.dy * 0.3 * row, y: base.y - m.out.dx * 0.3 * row,
          mine: true, atPier: !!pr && pr.readyAt <= h.now, name: b.name, nft: nftOf(b) });
      });
    }
  }
  // the neighbours' decor, as their plots show it to every visitor
  for (const g of h.gallery) {
    if (mine.has(g.plotId) || !world.plots[g.plotId]) continue;
    g.pieces.forEach((p, k) => {
      if (p.item === LIGHT && h.lights) return;
      const s = nextSpot(g.plotId);
      if (s) out.push({ id: `o:${g.plotId}:${k}`, kind: p.item, group: "decor", plotId: g.plotId, x: s.x, y: s.y, mine: false, color: hex(p.color), name: p.name ?? null });
    });
  }
  // the golden lighthouses of all residents: the gallery knows only the finest plots
  for (const l of h.lights ?? []) {
    if (l.plotId === null || mine.has(l.plotId) || !world.plots[l.plotId]) continue;
    const s = nextSpot(l.plotId);
    if (s) out.push({ id: `h:${l.n}`, kind: LIGHT, group: "decor", plotId: l.plotId, x: s.x, y: s.y, mine: false, name: plate(l), n: l.n });
  }
  for (const d of h.nftGallery ?? []) {
    if (mine.has(d.plotId) || !world.plots[d.plotId]) continue;
    const s = nextSpot(d.plotId);
    if (s) out.push({ id: `n:${d.edition}`, kind: nftSprite({ kind: "decor", name: d.name }), group: "decor", plotId: d.plotId, x: s.x, y: s.y, mine: false, name: d.name,
      nft: { edition: d.edition, asset: d.asset, index: d.index, copies: d.copies, cover: d.cover } });
  }
  return out;
}

const inPlot = (world: World, s: Spot) => {
  const p = world.plots[s.plotId];
  if (!p) return false;
  const n = world.size;
  const t = tileAt(n, Math.floor(s.x), Math.floor(s.y));
  return p.tiles.includes(t);
};

/** Where a thing is drawn at a moment (epoch seconds), and which way it faces in world tiles. */
export function thingAt(t: Thing, now: number): { x: number; y: number; moving: boolean; out: boolean } {
  const a = t.away;
  if (!a || a.ends <= a.started) return { x: t.x, y: t.y, moving: false, out: false };
  const p = (now - a.started) / (a.ends - a.started);
  if (a.kind === "fish") {
    // out of the harbour in the first 15% of the trip, fishing, back in the last 15%; done = home with the catch
    if (p >= 1) return { x: t.x, y: t.y, moving: false, out: false };
    const leg = p < 0.15 ? p / 0.15 : p > 0.85 ? (1 - p) / 0.15 : 1;
    const at = alongPath(a.path, leg);
    if (leg === 1) {
      const w = now / 40;
      return { x: at.x + Math.cos(w) * 0.6, y: at.y + Math.sin(w) * 0.6, moving: true, out: true };
    }
    return { ...at, moving: true, out: true };
  }
  if (p >= 1) {
    const end = a.path[a.path.length - 1];
    return { x: end.x, y: end.y, moving: false, out: true };
  }
  return { ...alongPath(a.path, Math.max(0, p)), moving: true, out: true };
}

/** Length of a path in tiles. */
const pathLength = (pts: { x: number; y: number }[]) => pts.reduce((l, p, i) => (i ? l + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);

/** Where a vehicle on a route stands on the map, and a point before and after it on the road (its heading). */
export interface RoadSpot { x: number; y: number; moving: boolean; out: boolean; back: { x: number; y: number }; front: { x: number; y: number } }

/**
 * Vehicles on the way to the same district keep at least `gap` tiles between them, so that several
 * sent at once drive as a convoy (the slowest last) and queue at the end instead of standing on top
 * of each other. Only the drawing moves: when a trip ends is the server's business.
 */
export function convoys(things: Thing[], now: number, gap: number): Map<string, RoadSpot> {
  const out = new Map<string, RoadSpot>();
  const groups = new Map<string, { t: Thing; path: { x: number; y: number }[]; d: number; done: boolean }[]>();
  for (const t of things) {
    const a = t.away;
    if (!a || a.kind !== "route" || a.ends <= a.started) continue;
    const p = Math.max(0, (now - a.started) / (a.ends - a.started));
    const key = `${a.mode}:${a.to}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({ t, path: a.path, d: Math.min(1, p) * pathLength(a.path), done: p >= 1 });
  }
  for (const list of groups.values()) {
    const total = pathLength(list[0].path);
    const step = Math.min(gap, total / list.length);
    list.sort((a, b) => a.d - b.d);
    for (let i = list.length - 2; i >= 0; i--) list[i].d = Math.min(list[i].d, list[i + 1].d - step);
    list.forEach((v, i) => {
      v.d = Math.min(total, Math.max(v.d, i ? list[i - 1].d + step : 0));
      const at = (d: number) => alongPath(v.path, total ? Math.max(0, Math.min(1, d / total)) : 0);
      out.set(v.t.id, { ...at(v.d), moving: !v.done, out: true, back: at(v.d - 1), front: at(v.d + 1) });
    });
  }
  return out;
}

function alongPath(pts: { x: number; y: number }[], t: number) {
  if (pts.length === 1) return pts[0];
  let total = 0;
  const seg: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    seg.push(d);
    total += d;
  }
  if (!total) return pts[pts.length - 1];
  let left = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? Math.min(1, left / seg[i]) : 1;
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k };
    }
    left -= seg[i];
  }
  return pts[pts.length - 1];
}

const ARR_KEY = (email: string) => `aquaterra-arrange:${email}`;
export function loadArrangement(email: string | null | undefined): Arrangement {
  if (!email) return {};
  try {
    const v = JSON.parse(localStorage.getItem(ARR_KEY(email)) ?? "{}");
    return v && typeof v === "object" ? (v as Arrangement) : {};
  } catch {
    return {};
  }
}
export function saveArrangement(email: string, a: Arrangement) {
  try {
    localStorage.setItem(ARR_KEY(email), JSON.stringify(a));
  } catch {
    /* private mode: arranging still works until the page reloads */
  }
}
