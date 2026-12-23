/**
 * The Lantern Piers: a wooden pier of the whole neighbourhood in every coastal district (sites.ts). Every home of the
 * district with a resident in it keeps one lantern burning there, with a ribbon in the colour its owner chose.
 * The list comes from the server (server/lanterns/lanterns.sql); this file knows where the piers stand and draws them.
 */
import { snowed } from "../winter/draw";
import { kindName, type World } from "../world/generator";
import { shade, type RGB } from "../world/palette";
import type { Lantern } from "./api";
import { drawFounderPlate, founderGlass, founderLight } from "../founders/post";
import { PIER_SITES } from "./sites";

/** The first pier, the one that carries the name plate. */
export const PIER_DISTRICT = "Goldgrass Plains";
/** Its name on the map, in search and in links (/world?at=Coral Reach › Lantern Pier). */
export const PIER_NAME = "Lantern Pier";
const LEN = 6;
/** Whose idea the pier and the Harbour Kitchen house were; the resident agreed to be named. */
export const IDEA_BY = "Solo";
/** The deck tile that carries the name plate. */
const PLATE_TILE = 4;
const PER_TILE = 3;
export const PIER_SLOTS = LEN * PER_TILE;
const WATER = new Set(["deep", "ocean", "shallow", "lake", "river"]);

/** The district of a pier typed in search or carried by a link; "Lantern Pier" alone is the first one. */
export function pierDistrict(q: string): string | null {
  const parts = q.split("›").map((x) => x.trim().toLowerCase());
  if (parts.pop() !== PIER_NAME.toLowerCase()) return null;
  if (!parts.length || !parts[0]) return PIER_DISTRICT;
  return Object.keys(PIER_SITES).find((d) => d.toLowerCase() === parts[0]) ?? null;
}

export const hasPier = (district: string | undefined): district is string => !!district && district in PIER_SITES;

/** The middle of the deck, for the camera. */
export function pierMiddle(district: string) {
  const [x, y, dx, dy] = PIER_SITES[district];
  return { x: x + (dx * LEN) / 2, y: y + (dy * LEN) / 2 };
}

/** The seat of the bench at the outer end, in tile units like a traveller's place. */
export function pierBench(district: string, across = 0) {
  const [x, y, dx, dy] = PIER_SITES[district];
  return { x: x + dx * (LEN + 0.27) + dy * across, y: y + dy * (LEN + 0.27) - dx * across };
}

/** Quarter turns from "runs down the world's y axis" to the way a pier runs. */
const pierWay = (dx: number, dy: number) => (dy === 1 ? 0 : dx === -1 ? 1 : dy === -1 ? 2 : 3);

/** The last deck tile, where the bench stands and the boat of the story is moored. */
export function pierEnd(district: string) {
  const [x, y, dx, dy] = PIER_SITES[district];
  return { x: x + dx * LEN, y: y + dy * LEN, way: pierWay(dx, dy) };
}

export interface PierTile {
  district: string; index: number; last: boolean; plate: boolean;
  /** Quarter turns from "runs down the world's y axis" to the way this pier runs. */
  way: number;
  lanterns: (Lantern | null)[];
}

/** World tile index of every deck tile, from the shore out. Empty where the map has no water there. */
export function lanternPierTiles(world: World, district = PIER_DISTRICT): number[] {
  const site = PIER_SITES[district];
  if (!site) return [];
  const [x, y, dx, dy] = site;
  const out: number[] = [];
  for (let k = 1; k <= LEN; k++) {
    const i = (y + dy * k) * world.size + x + dx * k;
    if (!WATER.has(kindName(world, i))) return [];
    out.push(i);
  }
  return out;
}

/** The lanterns that hang on a pier: everyone's while there is room, then the newest, and always my own. Oldest first. */
export function hung(lanterns: Lantern[], mine: (plotId: number) => boolean): Lantern[] {
  if (lanterns.length <= PIER_SLOTS) return lanterns;
  const newest = lanterns.slice(-PIER_SLOTS);
  const own = lanterns.find((l) => mine(l.plotId));
  return own && !newest.some((l) => mine(l.plotId)) ? [own, ...newest.slice(1)] : newest;
}

/** Deck tile -> its lanterns, for every pier. `homes`: lit homes of the whole world, oldest first. */
export function lanternTiles(world: World, homes: Lantern[], mine: (plotId: number) => boolean = () => false): Map<number, PierTile> {
  const by = new Map<string, Lantern[]>();
  for (const l of homes) {
    const d = world.districts[world.plots[l.plotId]?.district]?.name;
    if (hasPier(d)) by.set(d, [...(by.get(d) ?? []), l]);
  }
  const out = new Map<number, PierTile>();
  for (const district of Object.keys(PIER_SITES)) {
    const [, , dx, dy] = PIER_SITES[district];
    const lit = hung(by.get(district) ?? [], mine);
    const tiles = lanternPierTiles(world, district);
    tiles.forEach((t, k) => out.set(t, {
      district, index: k, last: k === tiles.length - 1, plate: k === PLATE_TILE && district === PIER_DISTRICT,
      way: pierWay(dx, dy),
      lanterns: Array.from({ length: PER_TILE }, (_, j) => lit[PIER_SLOTS - 1 - k * PER_TILE - j] ?? null),
    }));
  }
  return out;
}

/** Light of the lit lanterns on the water around the piers: water tile -> the lanterns near it, in tile units from its centre. */
export function lanternShine(world: World, tiles: Map<number, PierTile>): Map<number, [number, number][]> {
  const out = new Map<number, [number, number][]>();
  const n = world.size;
  for (const [t, p] of tiles) p.lanterns.forEach((l, j) => {
    if (!l) return;
    // along the pier (+v) and across it (u), as in drawLanternPier
    let fx = (p.index * PER_TILE + j) % 2 ? 0.34 : -0.34;
    let fy = -0.34 + j * 0.34;
    for (let k = 0; k < p.way; k++) [fx, fy] = [-fy, fx];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const i = t + dy * n + dx;
      if (WATER.has(kindName(world, i))) out.set(i, [...(out.get(i) ?? []), [fx - dx, fy - dy]]);
    }
  });
  return out;
}

/** The shine on one water tile, kept inside its own edges so tiles drawn later do not cut it. */
export function drawLanternShine(ctx: CanvasRenderingContext2D, px: number, py: number, tw: number, th: number, spots: [number, number][], turn: number) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px, py - th / 2);
  ctx.lineTo(px + tw / 2, py);
  ctx.lineTo(px, py + th / 2);
  ctx.lineTo(px - tw / 2, py);
  ctx.clip();
  for (let [u, v] of spots) {
    for (let k = 0; k < turn; k++) [u, v] = [-v, u];
    ctx.save();
    ctx.translate(px + ((u - v) * tw) / 2, py + ((u + v) * th) / 2 + 2);
    ctx.scale(1, 0.6);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
    g.addColorStop(0, "rgba(255,196,96,0.42)");
    g.addColorStop(1, "rgba(255,170,70,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-15, -15, 30, 30);
    ctx.restore();
  }
  ctx.restore();
}

type Pt = [number, number];

/** One tile of the pier; (px, py) is the centre of the water tile, `turn` the map's view rotation. */
export function drawLanternPier(ctx: CanvasRenderingContext2D, px: number, py: number, tw: number, th: number, tile: PierTile, turn: number, day: number, winter: boolean) {
  const night = day < 0.5;
  const q = turn + tile.way;
  const Z = 4.6;
  const rot = (u: number, v: number): Pt => {
    for (let k = 0; k < q; k++) [u, v] = [-v, u];
    return [u, v];
  };
  const P = (u: number, v: number, z: number): Pt => {
    const [a, b] = rot(u, v);
    return [px + ((a - b) * tw) / 2, py + ((a + b) * th) / 2 - z];
  };
  const depth = (u: number, v: number) => rot(u, v)[0] + rot(u, v)[1];
  const c = (rgb: RGB, k = 1) => shade(rgb, day, k);
  const poly = (pts: Pt[], fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
  };
  const line = (a: Pt, b: Pt, stroke: string, w: number) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  };
  const glow = (x: number, y: number, r: number, a: number, flat = 1, light = "") => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, flat);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(${light || "255,206,104"},${a})`);
    g.addColorStop(0.4, `rgba(${light || "255,186,80"},${a * 0.42})`);
    g.addColorStop(1, `rgba(${light || "255,176,70"},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  const WOOD: RGB = [166, 122, 82];
  const FRAME: RGB = [104, 72, 48];
  const box = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, rgb: RGB, top: RGB = rgb) => {
    for (const [nu, nv, a, b] of [[0, 1, [u0, v1], [u1, v1]], [1, 0, [u1, v1], [u1, v0]], [0, -1, [u1, v0], [u0, v0]], [-1, 0, [u0, v0], [u0, v1]]] as [number, number, Pt, Pt][]) {
      const [ru, rv] = rot(nu, nv);
      const k = rv > 0.5 ? 0.94 : ru > 0.5 ? 0.74 : 0;
      if (k) poly([P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)], c(rgb, k));
    }
    poly([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], c(top));
  };
  const half = 0.19;
  const wide = 0.4;
  const spots = tile.lanterns.map((l, j) => ({ l, u: ((tile.index * PER_TILE + j) % 2 ? 1 : -1) * (tile.last && j > 0 ? wide - 0.04 : half - 0.02), v: -0.34 + j * 0.34 }));

  // posts in the water, then the deck
  for (const v of [-0.34, 0.34]) for (const u of [-half, half]) {
    const a = P(u, v, -2.4);
    line(a, P(u, v, Z), c(FRAME, 0.72), 1.3);
    line([a[0] - 1.3, a[1]], [a[0] + 1.3, a[1]], "rgba(235,248,255,0.5)", 0.35);
  }
  const plank = winter ? snowed(WOOD, 0.35) : WOOD;
  box(-half, half, -0.5, tile.last ? 0 : 0.5, Z - 1, Z, FRAME, plank);
  if (tile.last) box(-wide, wide, -0.12, 0.5, Z - 1, Z, FRAME, plank);
  for (let v = -0.5; v < 0.5; v += 0.0625) {
    const w = tile.last && v >= -0.12 ? wide : half;
    line(P(-w, v, Z), P(w, v, Z), "rgba(62,40,24,0.55)", 0.28);
  }
  if (winter) for (const u of [-half + 0.02, half - 0.02]) if (!tile.last) line(P(u, -0.5, Z + 0.2), P(u, 0.5, Z + 0.2), c([246, 250, 255]), 0.9);

  // the name plate: a carved cedar board with gilded letters, on two chains under the side of the deck that faces the viewer
  if (tile.plate) {
    const u = depth(1, 0) > 0 ? half + 0.01 : -half - 0.01;
    const [a, b] = [P(u, -0.47, 0), P(u, 0.47, 0)].sort((p, q) => p[0] - q[0]);
    const w = (b[0] - a[0]) / 2;
    const h = 2;
    const gold = night ? "rgb(255,214,128)" : c([244, 200, 110]);
    ctx.save();
    ctx.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.5);
    if (night) glow(0, 0, w + 2.5, 0.4, 0.6);
    for (const x of [-w * 0.62, w * 0.62]) line([x, -Z + 2.2], [x, -h], c([196, 168, 112]), 0.32);
    /** A board with swallow-tail notches at both ends, like the signs over a harbour shop. */
    const board = (m: number) => {
      ctx.beginPath();
      ctx.moveTo(-w + m, -h + m);
      ctx.lineTo(w - m, -h + m);
      ctx.lineTo(w - 0.9 - m, 0);
      ctx.lineTo(w - m, h - m);
      ctx.lineTo(-w + m, h - m);
      ctx.lineTo(-w + 0.9 + m, 0);
      ctx.closePath();
    };
    ctx.save();
    ctx.translate(0, 0.35);
    board(0);
    ctx.fillStyle = c([44, 26, 16]);
    ctx.fill();
    ctx.restore();
    const wood = ctx.createLinearGradient(0, -h, 0, h);
    wood.addColorStop(0, night ? "rgb(112,66,38)" : c([146, 88, 50]));
    wood.addColorStop(1, night ? "rgb(74,42,26)" : c([104, 60, 34]));
    board(0);
    ctx.fillStyle = wood;
    ctx.fill();
    for (const y of [-1, 0.1, 1.15]) line([-w + 1.1, y], [w - 1.1, y - 0.12], "rgba(40,22,12,0.28)", 0.14);
    board(0.38);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 0.2;
    ctx.stroke();
    ctx.font = "italic 700 2.45px Georgia, 'Noto Serif', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(30,16,8,0.75)";
    ctx.fillText(`idea by ${IDEA_BY}`, 0.14, 0.22, 2 * w - 3);
    ctx.fillStyle = gold;
    ctx.fillText(`idea by ${IDEA_BY}`, 0, 0.06, 2 * w - 3);
    if (winter) line([-w + 0.3, -h], [w - 0.3, -h], c([248, 251, 255]), 0.6);
    ctx.restore();
  }

  /** A lantern on its post: lit, with the ribbon of its home, or dark and waiting for a neighbour. */
  const lantern = (l: Lantern | null, u: number, v: number) => {
    const foot = P(u, v, Z);
    const hook = P(u, v, Z + 10.4);
    line(foot, hook, c(FRAME, 0.8), 0.9);
    const x = hook[0] + 2.1;
    const y = hook[1] + 1;
    line([hook[0] - 0.4, hook[1] + 0.2], [x + 0.2, hook[1] + 0.2], c(FRAME, 0.8), 0.6);
    if (l) glow(x, y + 2.7, l.fresh ? (night ? 12 : 8.5) : night ? 9 : 5.5, night ? 0.95 : 0.7, 1, l.founder && founderLight(l.founder.tier));
    const metal = l?.founder && l.founder.tier > 1 ? "rgb(206,150,56)" : "rgb(44,40,42)";
    // handle, cap, glass and base
    ctx.strokeStyle = metal;
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.arc(x, y + 0.9, 0.9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = metal;
    ctx.fillRect(x - 1.15, y + 0.9, 2.3, 0.6);
    ctx.fillRect(x - 1.15, y + 3.9, 2.3, 0.6);
    ctx.fillStyle = l?.founder ? founderGlass(l.founder.tier) : l ? "rgb(255,226,138)" : night ? "rgb(54,64,84)" : "rgb(150,170,182)";
    ctx.fillRect(x - 0.9, y + 1.5, 1.8, 2.4);
    if (l) {
      ctx.fillStyle = "rgb(255,250,224)";
      ctx.beginPath();
      ctx.ellipse(x, y + 2.8, 0.42, 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = l.hex;
      ctx.beginPath();
      ctx.moveTo(x, y + 0.35);
      ctx.lineTo(x - 1.9, y - 0.65);
      ctx.lineTo(x - 1.75, y + 1.1);
      ctx.lineTo(x, y + 0.35);
      ctx.lineTo(x + 1.9, y - 0.65);
      ctx.lineTo(x + 1.75, y + 1.1);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 0.1, y + 0.3);
      ctx.lineTo(x + 1.5, y + 3.3);
      ctx.lineTo(x + 2.25, y + 2.9);
      ctx.lineTo(x + 0.4, y + 0.2);
      ctx.fill();
    }
    ctx.strokeStyle = metal;
    ctx.lineWidth = 0.22;
    ctx.strokeRect(x - 0.9, y + 1.5, 1.8, 2.4);
    if (winter) {
      ctx.fillStyle = c([248, 251, 255]);
      ctx.fillRect(x - 1.15, y + 0.6, 2.3, 0.4);
    }
  };
  /** The name on top of the post of a Keeper of the Light, drawn last so that no lantern in front hides it. */
  const named = (l: Lantern | null, u: number, v: number) => {
    if (l?.founder?.tier !== 3) return;
    const [x, y] = P(u, v, Z + 10.4);
    drawFounderPlate(ctx, x + 1.2, y - 2.7, l.founder.name, 1.9);
  };
  /** The bench for two at the end: its back to the sea, looking at the lit homes on the slope. */
  const bench = () => {
    const wood: RGB = [134, 86, 52];
    const back = () => box(-0.2, 0.2, 0.36, 0.385, Z + 1, Z + 4.6, wood);
    const seat = () => {
      for (const u of [-0.18, 0.16]) box(u, u + 0.02, 0.24, 0.36, Z, Z + 1.5, FRAME);
      box(-0.2, 0.2, 0.22, 0.36, Z + 1.5, Z + 2.1, wood, winter ? snowed(wood, 0.3) : wood);
    };
    if (depth(0, 1) > 0) { seat(); back(); } else { back(); seat(); }
  };
  const items = spots.map((s) => ({ d: depth(s.u, s.v), f: () => lantern(s.l, s.u, s.v) }));
  if (tile.last) items.push({ d: depth(0, 0.3), f: bench });
  items.sort((a, b) => a.d - b.d).forEach((i) => i.f());
  spots.forEach((s) => named(s.l, s.u, s.v));
}
