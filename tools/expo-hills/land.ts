/**
 * The land of Expo Hills, made once and kept as pictures: the shape of the coast is the outline that Alexander drew over
 * the map (shore.json: distance to the coast, a quarter of a map pixel each), hills, a river, a lake, rice terraces and
 * paths are laid out here. Points are map pixels from the middle of Expo Park in the first view of the map.
 * Run: node tools/expo-hills/bake.mjs
 */
import shoreData from "./shore.json";
import { HILL_ART, type HillId } from "../../src/game/founders/hillsArt";
import { THING_BOX, THING_KINDS, type ThingKind } from "../../src/game/founders/hillsThings";

type XY = [number, number];
type XYZ = [number, number, number];
/** The plan was drawn over a screenshot of the map: a point of that picture in map pixels. */
const S = 0.856;
const M = (sx: number, sy: number): XY => [(sx - 1081) / S, (sy - 518) / S];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Distance to the coast in map pixels, inside > 0. */
const shore = (x: number, y: number) => {
  const { x0, y0, step, w, h, d } = shoreData;
  const a0 = (x - x0) / step, b0 = (y - y0) / step, a = clamp(a0, 0, w - 1.01), b = clamp(b0, 0, h - 1.01);
  const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, over = Math.hypot(a - a0, b - b0) * step;
  return lerp(lerp(d[j * w + i], d[j * w + i + 1], f), lerp(d[(j + 1) * w + i], d[(j + 1) * w + i + 1], f), g) / 4 - over;
};
/** Distance to a line on the ground (the ground is seen at an angle, so y counts double) and the height along it. */
const near = (pts: number[][], x: number, y: number): XY => {
  let best = 1e9, val = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay, az = 0] = pts[i], [bx, by, bz = 0] = pts[i + 1], dx = bx - ax, dy = (by - ay) * 2;
    const t = clamp(((x - ax) * dx + (y - ay) * 2 * dy) / (dx * dx + dy * dy)), d = Math.hypot(x - ax - dx * t, (y - ay) * 2 - dy * t);
    if (d < best) { best = d; val = lerp(az, bz, t); }
  }
  return [best, val];
};
const curve = (pts: number[][], n = 8) => {
  const o: number[][] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) { const t = k / n; o.push(p[1].map((_, c) => 0.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t ** 3))); }
  }
  o.push(pts[pts.length - 1]);
  return o;
};
const line = (pts: number[][]) => pts.map(([x, y, z = 0]) => [...M(x, y), z]);

// ---- the plan, in points of the screenshot ----
/** Foot of each monument, its size and the radius of the level ground around it. */
const PLACE: Record<Exclude<HillId, "greatwall">, [number, number, number, number]> = {
  castle: [868, 118, 1.25, 60], citadel: [520, 262, 1.35, 82], columns: [754, 252, 1.2, 58], rose: [886, 284, 1.12, 52], gardens: [798, 362, 1.12, 74],
  windmill: [392, 262, 1.3, 32], pagoda: [680, 316, 1.2, 38], aqueduct: [598, 398, 1.3, 0], fivelotus: [420, 382, 1.12, 82], noongate: [602, 500, 1.12, 68],
  turtle: [492, 498, 1.2, 0], pillar: [414, 478, 1.15, 40], bridge: [560, 572, 1.2, 0], colossus: [212, 452, 1.3, 38], redgate: [752, 492, 1.3, 0],
};
/** How far the foot reaches towards the viewer, in tiles. */
const FRONT: Partial<Record<HillId, number>> = { gardens: 3.6, fivelotus: 4.3, citadel: 3.7, castle: 3.6, noongate: 3, columns: 2.7, rose: 2.4, pillar: 2.2, turtle: 1.9, bridge: 1.9, pagoda: 1.8, colossus: 1.4, windmill: 1.5, aqueduct: 2.4 };
const HILL = [[868, 118, 88, 78], [520, 185, 140, 58], [600, 170, 90, 58], [430, 175, 80, 46], [754, 234, 92, 48], [775, 190, 80, 52], [888, 250, 60, 30], [392, 262, 66, 40], [680, 316, 60, 24], [670, 395, 60, 30], [525, 370, 56, 28], [330, 330, 70, 20], [330, 430, 80, 18], [820, 300, 80, 24]].map(([x, y, r, h]) => [...M(x, y), r / S, h]);
const LAKE = [...M(494, 500), 66 / S, 70 / S], LAKEZ = 7;
const RIVER = curve(line([[628, 262, 50], [622, 285, 48], [616, 306, 46], [611, 322, 24], [606, 345, 21], [601, 362, 20], [597, 376, 11], [566, 425, 9], [525, 462, 7], [500, 480, 7]]));
const OUT = curve(line([[505, 520, 7], [540, 556, 6], [578, 588, 4], [604, 618, -3]]));
const WALL = curve(line([[352, 268], [385, 200], [430, 158], [495, 136], [560, 124], [622, 160], [690, 186], [745, 184], [785, 140], [812, 100]]), 10);
const PATHS = [
  [[912, 438], [880, 420], [845, 418], [800, 415], [752, 408], [712, 372], [690, 345], [655, 336]],
  [[712, 372], [735, 340], [758, 312], [754, 275]], [[845, 418], [872, 372], [880, 318], [850, 236], [800, 190], [822, 150], [868, 128]],
  [[752, 408], [700, 425], [648, 440], [600, 455], [590, 480]], [[590, 520], [575, 550], [560, 572], [528, 562], [480, 551], [430, 548], [402, 528], [398, 500]],
  [[655, 336], [588, 332], [545, 330], [520, 300]], [[545, 330], [490, 352], [452, 368]], [[398, 500], [380, 455], [380, 425], [400, 402]],
  [[380, 455], [310, 440], [262, 442], [218, 460]], [[380, 425], [345, 370], [358, 310], [385, 275]],
].map((p) => curve(line(p), 6));
const RICE = [...M(452, 594), 72 / S, 62 / S];
const inEll = (e: number[], x: number, y: number) => Math.hypot((x - e[0]) / e[2], ((y - e[1]) * 2) / e[3]);
const riceAt = (x: number, y: number) => 7.7 + 26 * smooth(4, 60, shore(x, y)) * clamp(1.05 - Math.hypot(x - (RICE[0] - 22), (y - (RICE[1] - 26)) * 2) / 105 + (noise(x / 24, y / 12) - 0.5) * 0.35);

const pads = Object.values(PLACE).filter((p) => p[3]).map(([x, y, , r]) => ({ x: M(x, y)[0], y: M(x, y)[1], r, z: 0 }));
const raw = (x: number, y: number) => {
  const d = shore(x, y);
  if (d < -4) return -6;
  let h = 5;
  for (const [hx, hy, r, a] of HILL) { const e = ((x - hx) ** 2 + ((y - hy) * 2) ** 2) / (r * r); if (e < 9) h += a * Math.exp(-e * 1.5); }
  h += (noise(x / 46, y / 23) - 0.45) * 13 * smooth(12, 60, d) + (noise(x / 17 + 9, y / 8.5) - 0.5) * 3.4 * smooth(8, 30, d);
  // beaches in the south, cliffs in the north
  return h * lerp(smooth(-3, 58, d), smooth(-4, 13, d), smooth(-120, -300, y) * 0.75 + 0.1) - (d < 0 ? 4 : 0);
};
for (const p of pads) p.z = raw(p.x, p.y);
/** The level ground by the shore, where the crystal bridge from Expo Park comes down; the gate stands a little inland on the path. */
const GATE = M(908, 438), GATEPOST = M(874, 421);
function land(x: number, y: number) {
  let h = raw(x, y);
  const d = shore(x, y);
  if (h < -5) return h;
  for (const p of pads) { const e = Math.hypot(x - p.x, (y - p.y) * 2); if (e < p.r * 1.75) h = lerp(p.z, h, smooth(p.r * 0.9, p.r * 1.75, e)); }
  h = lerp(6, h, smooth(60, 130, Math.hypot(x - GATE[0], (y - GATE[1]) * 2)));
  const rice = inEll(RICE, x, y);
  if (rice < 1.15) { const v = riceAt(x, y) / 3.2, f = v - Math.floor(v); h = lerp((Math.floor(v) + smooth(0, 0.16, f)) * 3.2, h, smooth(0.95, 1.15, rice)); }
  const lk = inEll(LAKE, x, y) + (noise(x / 20, y / 10) - 0.5) * 0.16;
  h = lerp(LAKEZ - 3, h, smooth(0.92, 1.3, lk));
  if (lk > 1.02 && lk < 1.5) h = Math.max(h, lerp(LAKEZ - 1, LAKEZ + 1, smooth(1.02, 1.12, lk)) - Math.max(0, lk - 1.2) * 20);
  for (const [R, w] of [[RIVER, 10], [OUT, 11]] as [number[][], number][]) {
    const [e, z] = near(R, x, y);
    if (e < w * 4.2) h = lerp(Math.min(z - 2, h), h, smooth(w * 0.8, w * 4.2, e));
    if (e > w && e < w * 3 && z > 1 && lk > 1.1) h = Math.max(h, z - 1.5 + 2.6 * smooth(w, w * 1.4, e) - Math.max(0, e - w * 1.4) * 0.5);
  }
  return d < 0 ? Math.min(h, d * 0.7) : h;
}

// ---- heights, water and paths on a grid: one sample per map pixel across, two down ----
const GX0 = -1165, GX1 = -110, GY0 = -600, GY1 = 182, gw = GX1 - GX0 + 1, gh = (GY1 - GY0) * 2 + 1;
const Z = new Float32Array(gw * gh).fill(-20), WAT = new Float32Array(gw * gh).fill(-99), PATH = new Float32Array(gw * gh).fill(99);
for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
  const x = GX0 + i, y = GY0 + j / 2, k = j * gw + i;
  Z[k] = land(x, y);
  if (Z[k] < -4) continue;
  if (inEll(LAKE, x, y) < 1.19) WAT[k] = LAKEZ;
  for (const R of [RIVER, OUT]) { const [e, z] = near(R, x, y); if (e < 15) WAT[k] = Math.max(WAT[k], z); }
}
for (const p of PATHS) {
  const xs = p.map((a) => a[0]), ys = p.map((a) => a[1]);
  for (let y = Math.floor(Math.min(...ys) - 8); y < Math.max(...ys) + 8; y += 0.5) for (let x = Math.floor(Math.min(...xs) - 12); x < Math.max(...xs) + 12; x++) {
    const i = x - GX0, j = (y - GY0) * 2;
    if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
    PATH[j * gw + i] = Math.min(PATH[j * gw + i], near(p, x, y)[0]);
  }
}
const at = (A: Float32Array, x: number, y: number) => { const a = clamp(x - GX0, 0, gw - 1.01), b = clamp((y - GY0) * 2, 0, gh - 1.01), i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, k = j * gw + i; return lerp(lerp(A[k], A[k + 1], f), lerp(A[k + gw], A[k + gw + 1], f), g); };
const hAt = (x: number, y: number) => (y < GY0 || y > GY1 - 1 || x > GX1 - 1 || x < GX0 ? -20 : at(Z, x, y));

// ---- the four views of the map ----
/** A point of the first view as the map shows it after r turns, and back. */
const toView = (x: number, y: number, r: number): XY => (r === 0 ? [x, y] : r === 1 ? [-2 * y, x / 2] : r === 2 ? [-x, -y] : [2 * y, -x / 2]);
const fromView = (X: number, Y: number, r: number): XY => toView(X, Y, (4 - r) % 4);

// ---- what stands on the island ----
interface Thing { kind: ThingKind; x: number; y: number; z: number; s: number; v: number; to?: XYZ; front: number }
const things: Thing[] = [];
const busy: XYZ[] = [];
const free = (x: number, y: number, r: number) => busy.every(([a, b, c]) => Math.hypot(x - a, (y - b) * 2) > c + r);
const put = (kind: ThingKind, x: number, y: number, z: number, s = 1, v = 0, to?: XYZ, front = 0) => things.push({ kind, x, y, z, s, v, to, front });
const monuments: Record<string, { x: number; y: number; z: number; zoom: number }> = {};
for (const [id, [sx, sy, zoom, r]] of Object.entries(PLACE)) {
  const [x, y] = M(sx, sy);
  monuments[id] = { x, y, zoom, z: r ? hAt(x, y) : id === "redgate" ? 0 : id === "aqueduct" ? 14 : id === "bridge" ? 9 : LAKEZ };
  busy.push([x, y, (r || 34) * (id === "pagoda" || id === "windmill" ? 0.8 : 0.95)]);
  // the long ones keep their way free in both directions, as the turned map shows them
  if (id === "aqueduct") for (let u = -2; u <= 2; u += 0.5) busy.push([x + u * 16 * zoom, y + u * 8 * zoom, 14]);
}
for (let i = 0; i + 1 < WALL.length; i++) {
  const [a, b] = [WALL[i], WALL[i + 1]];
  busy.push([a[0], a[1], 9]);
  put("wall", a[0], a[1], hAt(a[0], a[1]), 1, 0, [b[0], b[1], hAt(b[0], b[1])]);
}
const TOWERS = WALL.filter((_, i) => i % 10 === 0).map(([x, y]) => ({ x, y, z: hAt(x, y) }));
for (const t of TOWERS) busy.push([t.x, t.y, 18]);
monuments.greatwall = { ...TOWERS[6], zoom: 1.2 };

// ---- the land for houses and fields: whole tiles away from every monument, wall, path and water, not too steep ----
/** What a house or a field may never touch: the monuments with their wide foot, the wall, the gate and the way to the bridge. */
const solid: XYZ[] = [...busy];
for (const [id, m] of Object.entries(monuments)) if (id !== "greatwall") solid.push([m.x, m.y, HILL_ART[id as HillId].half * m.zoom]);
const way = Array.from({ length: 6 }, (_, i): XYZ => [lerp(GATEPOST[0], GATE[0], i / 5), lerp(GATEPOST[1], GATE[1], i / 5), 26]);
solid.push(...way);
/** A corner or the middle of a tile, given from the middle of Expo Park, in map pixels. */
const spot = (dx: number, dy: number): XY => [(dx - dy) * 16, (dx + dy) * 8];
const CORNERS = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
/** o: free ground for a house or a field; w: ground to walk on; .: a monument, water or a cliff. */
const ground = (dx: number, dy: number) => {
  const pts = [[0, 0], ...CORNERS].map(([a, b]) => spot(dx + a, dy + b)), zs = pts.map(([x, y]) => hAt(x, y)), rise = Math.max(...zs) - Math.min(...zs);
  const off = (r: number) => solid.every(([a, b, c]) => Math.hypot(pts[0][0] - a, (pts[0][1] - b) * 2) > c + r);
  const dry = pts.every(([x, y]) => shore(x, y) > 0 && at(WAT, x, y) < -5) && Math.min(...zs) > 1;
  if (dry && rise <= 9 && pts.every(([x, y]) => shore(x, y) > 5 && at(PATH, x, y) > 6.5 && inEll(RICE, x, y) > 1.06) && off(16)) return "o";
  return dry && rise <= 14 && off(-14) ? "w" : ".";
};
/** The middle of Expo Park in world tiles, and the side of a plot (WATER_CELL). */
const MX = 378, MY = 228.5, CELL = 8;
const onLand = (x: number, y: number) => shore(...spot(x - MX, y - MY)) > 0;
/** The borders of the plots, one tile side each: the tile it starts at, 1 if it runs along x, and five heights along it. */
const lines: number[][] = [];
const edge = (l: number[], u: number): XY => (l[2] ? spot(l[0] - 0.5 + u - MX, l[1] - 0.5 - MY) : spot(l[0] - 0.5 - MX, l[1] - 0.5 + u - MY));
for (let y = 150; y < 300; y++) for (let x = 300; x < 420; x++) {
  const add = (along: number) => {
    const l = [x, y, along], zs = [0, 0.25, 0.5, 0.75, 1].map((u) => { const [a, b] = edge(l, u); return shore(a, b) > 1 ? Math.max(0, hAt(a, b), at(WAT, a, b)) : -9; });
    if (zs.some((z) => z > -9)) lines.push([...l, ...zs.map((z) => Math.round(z * 10) / 10)]);
  };
  if (x % CELL === 0 && (onLand(x, y) || onLand(x - 1, y))) add(0);
  if (y % CELL === 0 && (onLand(x, y) || onLand(x, y - 1))) add(1);
}

const valley = M(478, 520);
for (let i = 0, trees = 0; i < 9000 && trees < 1000; i++) {
  const x = lerp(-1090, -130, rnd()), y = lerp(-560, 160, rnd()), d = shore(x, y);
  if (d < 9 || rnd() > smooth(0.34, 0.62, noise(x / 52 + 3, y / 26 + 8)) * 0.95 + 0.07) continue;
  const z = hAt(x, y);
  if (at(WAT, x, y) > -5 || at(WAT, x + 6, y) > -5 || at(WAT, x - 6, y) > -5 || at(PATH, x, y) < 9 || inEll(RICE, x, y) < 1.12 || !free(x, y, 5)) continue;
  if (Math.hypot((hAt(x + 3, y) - hAt(x - 3, y)) / 6, (hAt(x, y + 1.5) - hAt(x, y - 1.5)) / 6) > 1 || near(WALL, x, y - 12)[0] < 26) continue;
  const r = rnd(), v = Math.floor(rnd() * 8), s = 0.8 + rnd() * 0.45, inV = Math.hypot(x - valley[0], (y - valley[1]) * 2) < 190;
  const kind: ThingKind = d < 26 && y > -190 && r < 0.6 ? "palm" : inV ? (r < 0.4 ? "bamboo" : r < 0.55 ? "blossom" : r < 0.66 ? "palm" : "round") : z > 46 ? (r < 0.75 ? "pine" : "round") : r < 0.62 ? "round" : r < 0.78 ? "pine" : r < 0.9 ? "cypress" : "blossom";
  busy.push([x, y, 1.5]);
  trees++;
  put(kind, x, y, z, s, v % 4);
}
for (const p of PATHS) for (let i = 2; i < p.length - 1; i += 4) {
  const x = p[i][0] + (i % 8 === 2 ? 7 : -7), y = p[i][1] + 1;
  if (free(x, y, -8) && at(WAT, x, y) < -5 && shore(x, y) > 5) put("lamp", x, y, hAt(x, y));
}
for (const [sx, sy, f] of [[440, 518, 0], [520, 520, 1], [478, 536, 0], [532, 488, 0], [534, 508, 1]]) { const [x, y] = M(sx, sy); if (at(WAT, x, y) > -5) put("basket", x, y, LAKEZ, 1.05, f); }
for (const [sx, sy, f] of [[432, 596, 0], [470, 604, 1], [494, 588, 0]]) { const [x, y] = M(sx, sy); put("basket", x, y, hAt(x, y), 0.95, f, undefined, 3); }
for (let i = 0; i < 150; i++) {
  const a = rnd() * 7, r = 0.5 + rnd() * 0.42, x = LAKE[0] + Math.cos(a) * r * LAKE[2], y = LAKE[1] + (Math.sin(a) * r * LAKE[3]) / 2;
  if (at(Z, x, y) > LAKEZ - 1.4 || noise(x / 18, y / 9) < 0.45) continue;
  put("lotus", x, y, LAKEZ, 1, rnd() < 0.42 ? 1 : 0, undefined, -3);
}
for (const [a, b] of [[[512, 556], [470, 566]], [[424, 548], [470, 566]], [[620, 545], [592, 556]]] as [XY, XY][]) { const A = M(...a), B = M(...b); put("string", A[0], A[1], hAt(...A), 1, 0, [B[0], B[1], hAt(...B)]); }
// nothing grows on the way to the bridge
for (let i = things.length - 1; i >= 0; i--) if (way.some(([a, b, c]) => Math.hypot(things[i].x - a, (things[i].y - b) * 2) < c)) things.splice(i, 1);
put("gate", ...GATEPOST, hAt(...GATEPOST), 1.25, 0, undefined, 6);
for (let i = 0; i < 90; i++) { const a = rnd() * 7, r = Math.sqrt(rnd()) * 180, x = valley[0] + Math.cos(a) * r, y = valley[1] + (Math.sin(a) * r) / 2; if (shore(x, y) > 6) put("fly", x, y, Math.max(LAKEZ, hAt(x, y)) + 8 + rnd() * 10); }

// ---- the colours of the land ----
const GRASS = [[122, 180, 86], [146, 196, 96], [98, 160, 82]], ROCK = [158, 146, 130], SAND = [240, 220, 170], STONES = [240, 226, 194];
function colour(X: number, Y: number, x: number, y: number, z: number, wz: number, r: number, night: boolean): number[] {
  const e = 1.5, H = (a: number, b: number) => hAt(...fromView(a, b, r));
  const gx = (H(X + e, Y) - H(X - e, Y)) / (2 * e), gy = (H(X, Y + e / 2) - H(X, Y - e / 2)) / (2 * e), steep = Math.hypot(gx, gy), d = shore(x, y);
  // light from the upper left of the view, as on the monuments
  const nl = 1 / Math.sqrt(1 + gx * gx + gy * gy);
  let li = 0.52 + (0.62 * gx + 0.12 * gy + 0.78) * nl * 0.62;
  li = Math.max(0.62, lerp(li, Math.round(li * 11) / 11, 0.55));
  if (d < 3) li = Math.max(li, 0.86);
  if (wz > z) {
    // the river runs down the first view, so a fall is a step of the water along its y
    const up = at(WAT, x, y - 2), fall = up - wz > 0.8 && inEll(LAKE, x, y) > 1.15 && Math.abs(at(WAT, x, y + 2) - up) < 30, dp = clamp((wz - z) / 3.5);
    if (fall) { const c = noise(x / 1.6, y / 9) > 0.42 ? [244, 252, 255] : [176, 226, 242]; return night ? c.map((v) => v * 0.78) : c; }
    const c = [lerp(150, 74, dp), lerp(216, 172, dp), lerp(214, 202, dp)];
    return night ? [c[0] * 0.26, c[1] * 0.46, c[2] * 0.56] : c;
  }
  const n1 = noise(x / 30 + 40, y / 15), n2 = noise(x / 6, y / 3);
  let c = (n1 > 0.6 ? GRASS[1] : n1 < 0.36 ? GRASS[2] : GRASS[0]).map((v) => v * (0.97 + n2 * 0.06));
  if (inEll(RICE, x, y) < 1.02) {
    const v = riceAt(x, y) / 3.2, f = v - Math.floor(v), row = Math.abs(((((x + y * 2) / 4.2) % 1) + 1) % 1 - 0.5) > 0.22;
    li = 1;
    c = f < 0.18 ? [148, 122, 78] : f < 0.3 ? [168, 204, 96] : z > 17 ? (row ? [222, 200, 86] : [190, 170, 78]) : row ? [142, 204, 88] : [112, 186, 170];
  } else {
    if (steep > 1.05) { const s = Math.floor(z / 4 + noise(x / 9, y / 5) * 2) % 2, u = noise(X / 3.2, z / 16); c = ROCK.map((v) => v * (s ? 1.02 : 0.975) * (0.93 + u * 0.14)); }
    else if (steep > 0.86) c = [130, 152, 92];
    if (z < 6.4 && d < 24 && steep < 0.9) c = d < 5 ? [222, 198, 146] : SAND;
    const p = at(PATH, x, y);
    if (p < 6 && d > 4) c = p > 4.7 ? STONES.map((v) => v * 0.82) : STONES;
  }
  const k = night ? [0.4, 0.5, 0.66] : [1, 1, 1];
  return c.map((v, i) => v * li * k[i]);
}

/** How much finer the pictures are than the map at scale 1. */
const K = 1.5;
export interface View { x: number; y: number; w: number; h: number; day: HTMLCanvasElement; night: HTMLCanvasElement; cuts: Record<string, number[] | 1>; /** Which quarters of each border are in sight, and which tiles. */ seen: string; tiles: string }


/** One view of the island: the picture of the bare land by day and by night, and what of each thing hides behind a hill. */
export function view(r: number): View {
  let [X0, X1, Y0, Y1] = [1e9, -1e9, 1e9, -1e9];
  for (let y = GY0 - 40; y < GY1 + 40; y += 4) for (let x = GX0 - 60; x < GX1 + 60; x += 4) if (shore(x, y) > -56) { const [X, Y] = toView(x, y, r); X0 = Math.min(X0, X); X1 = Math.max(X1, X); Y0 = Math.min(Y0, Y - Math.max(0, hAt(x, y))); Y1 = Math.max(Y1, Y); }
  [X0, X1, Y0, Y1] = [Math.floor(X0) - 4, Math.ceil(X1) + 4, Math.floor(Y0) - 4, Math.ceil(Y1) + 4];
  const W = Math.round((X1 - X0) * K), H = Math.round((Y1 - Y0) * K), depth = new Float32Array(W * H).fill(-9999);
  const make = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; return { c, g, im: g.createImageData(W, H) }; };
  const pics = [make(), make()];
  const set = (k: number, n: number, c: number[], a: number) => { const px = pics[n].im.data; for (let i = 0; i < 3; i++) px[k * 4 + i] = c[i]; px[k * 4 + 3] = a; };
  for (let X = 0; X < W; X++) {
    const vx = X0 + (X + 0.5) / K;
    let top = H;
    for (let vy = Y1; vy > Y0; vy -= 0.5 / K) {
      const [x, y] = fromView(vx, vy, r), z0 = hAt(x, y), wz = z0 > -3.5 ? at(WAT, x, y) : -99, z = Math.max(z0, wz > -5 ? wz : -99);
      if (z <= -0.2) { top = Math.min(top, Math.floor((vy - Y0) * K)); continue; }
      const Y = Math.floor((vy - z - Y0) * K);
      if (Y >= top) continue;
      for (const n of [0, 1]) { const c = colour(vx, vy, x, y, z0, wz, r, !!n); for (let q = Math.max(0, Y); q < top; q++) set(q * W + X, n, c, 255); }
      for (let q = Math.max(0, Y); q < top; q++) depth[q * W + X] = vy;
      top = Y;
    }
  }
  // shallow water and foam around the coast, clear towards the open sea
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const k = Y * W + X;
    if (depth[k] > -9000) continue;
    const [x, y] = fromView(X0 + X / K, Y0 + Y / K, r), d = -shore(x, y) + (noise(x / 14, y / 7) - 0.5) * 9;
    const a = d < 0 ? 0.6 : 0.6 * (1 - clamp(d / 46)) ** 1.5;
    if (a <= 0.004) continue;
    const foam = d > 2 && d < 4.6 ? 0.75 : d > 13 && d < 14.4 ? 0.35 : 0;
    const mixIn = (c: number[], f: number) => { const o = f + a * (1 - f); return [c.map((v) => (255 * f + v * a * (1 - f)) / o), o * 255] as [number[], number]; };
    set(k, 0, ...mixIn([122, 222, 220], foam));
    set(k, 1, ...mixIn([52, 122, 150], foam * 0.4));
  }
  // pools of warm light around the monuments at night
  for (const [id, m] of Object.entries(monuments)) {
    const [vx, vy] = toView(m.x, m.y, r), R = (HILL_ART[id as HillId].half + 30) * m.zoom * 1.15, c = id === "redgate" ? [255, 110, 60] : id === "bridge" ? [255, 160, 90] : [255, 200, 116], cy = vy - m.z, px = pics[1].im.data;
    for (let Y = Math.max(0, Math.floor((cy - R / 2 - Y0) * K)); Y < Math.min(H, (cy + R / 2 - Y0) * K); Y++) for (let X = Math.max(0, Math.floor((vx - R - X0) * K)); X < Math.min(W, (vx + R - X0) * K); X++) {
      const k = Y * W + X, e = Math.hypot((X / K + X0 - vx) / R, ((Y / K + Y0 - cy) * 2) / R);
      if (e >= 1 || (depth[k] > -9000 && Math.abs(depth[k] - vy) > R)) continue;
      const a = 0.5 * (1 - e) ** 1.5;
      for (let i = 0; i < 3; i++) px[k * 4 + i] = Math.min(255, px[k * 4 + i] * (1 + a * 1.5) + c[i] * a * 0.55);
      if (depth[k] < -9000) px[k * 4 + 3] = Math.max(px[k * 4 + 3], a * 150);
    }
  }
  for (const p of pics) p.g.putImageData(p.im, 0, 0);

  // what a hill hides, in map pixels up from the foot, for six columns across; 1: all of it
  const cuts: View["cuts"] = {};
  const hide = (key: string, vx: number, vy: number, z: number, half: number, height: number, front: number) => {
    const cols = Array.from({ length: 6 }, (_, i) => {
      const X = Math.round((vx - half + (2 * half * i) / 5 - X0) * K);
      if (X < 0 || X >= W) return 0;
      let hid = 0;
      for (let up = -front; up < height; up += 0.5) { const Y = Math.round((vy - z - up - Y0) * K); if (Y < 0 || Y >= H) continue; if (depth[Y * W + X] > vy + front + 3) hid = up; }
      return Math.round(Math.max(0, hid) * 2) / 2;
    });
    if (cols.every((c) => c >= height * 0.9)) cuts[key] = 1;
    else if (cols.some((c) => c > 2.5)) cuts[key] = cols;
  };
  things.forEach((t, i) => {
    const [vx, vy] = toView(t.x, t.y, r);
    const [half, h] = THING_BOX[t.kind];
    if (t.kind === "string" || t.kind === "wall") { const [bx, by] = toView(t.to![0], t.to![1], r); hide(String(i), (vx + bx) / 2, Math.max(vy, by), Math.max(t.z, t.to![2]) - 0, Math.max(3, Math.abs(vx - bx) / 2), 16, 0); }
    else hide(String(i), vx, vy, t.z, (t.kind === "lamp" ? 2 : half) * t.s * 0.8, (t.kind === "lamp" ? 13 : h) * t.s, Math.max(0, t.front));
  });
  for (const [id, m] of Object.entries(monuments)) if (id !== "greatwall") { const [vx, vy] = toView(m.x, m.y, r); hide(id, vx, vy, m.z, HILL_ART[id as HillId].half * m.zoom * 0.9, HILL_ART[id as HillId].h * m.zoom, (FRONT[id as HillId] ?? 0.3) * 8 * m.zoom); }
  TOWERS.forEach((t, i) => { const [vx, vy] = toView(t.x, t.y, r); hide(`tower${i}`, vx, vy, t.z, 14, 40, 5); });
  const clear = (x: number, y: number, z: number) => { const [vx, vy] = toView(x, y, r), k = Math.round((vy - z - Y0) * K) * W + Math.round((vx - X0) * K); return !(depth[k] > vy + 5); };
  const seen = lines.map((l) => [0, 1, 2, 3].reduce((m, i) => m + (l[3 + i] > -9 && l[4 + i] > -9 && clear(...edge(l, (i + 0.5) / 4), (l[3 + i] + l[4 + i]) / 2) ? 1 << i : 0), 0).toString(16)).join("");
  const tiles = rows().map(([y, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => { const p = spot(a + i - MX, y - MY); return clear(...p, hAt(...p)) ? "1" : "0"; }).join("")).join("");
  return { x: X0, y: Y0, w: X1 - X0, h: Y1 - Y0, day: pics[0].c, night: pics[1].c, cuts, seen, tiles };
}

const r1 = (v: number) => Math.round(v * 10) / 10, r3 = (v: number) => Math.round(v * 1000) / 1000;
const tile = (x: number, y: number): XY => [r3(x / 32 + y / 16), r3(y / 16 - x / 32)];
/** The land under the aqueduct along its length, for a view where it runs down to the right and one where it is turned. */
const under = [0, 1, 2, 3].map((r) => { const m = monuments.aqueduct, [X, Y] = toView(m.x, m.y, r), f = r % 2 ? -1 : 1; return Array.from({ length: 21 }, (_, i) => { const u = ((i - 10) / 10) * 2.2; return r1(Math.max(-14, hAt(...fromView(X + f * u * 16 * m.zoom, Y + u * 8 * m.zoom, r))) - m.z); }); });

/** The tiles of the island: row, first column, last column. */
let rowsOf: XYZ[] | null = null;
const rows = () => (rowsOf ??= facts().plan.tiles);

export const facts = () => {
  const tiles: XYZ[] = [];
  let sum = [0, 0, 0];
  for (let y = 150; y < 300; y++) { let from: number | null = null; for (let x = 300; x <= 420; x++) {
    const dx = x - 378, dy = y - 228.5, on = x < 420 && shore((dx - dy) * 16, (dx + dy) * 8) > 0;
    if (on) { sum = [sum[0] + dx, sum[1] + dy, sum[2] + 1]; from ??= x; } else if (from !== null) { tiles.push([y, from, x - 1]); from = null; }
  } }
  return {
    plan: { mid: [r1(sum[0] / sum[2]), r1(sum[1] / sum[2])], monuments: Object.fromEntries(Object.entries(monuments).map(([id, m]) => [id, [...tile(m.x, m.y), r1(m.z), m.zoom]])), tiles,
      // for every row: what each tile is good for, and the height of its middle
      ground: tiles.map(([y, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => ground(a + i - MX, y - MY)).join("")),
      heights: tiles.map(([y, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => Math.max(1, Math.round(hAt(...spot(a + i - MX, y - MY)))))) },
    land: {
      things: things.map((t) => [THING_KINDS.indexOf(t.kind), r1(t.x), r1(t.y), r1(t.z), Math.round(t.s * 100) / 100, t.v, t.front, ...(t.to ?? []).map(r1)]),
      towers: TOWERS.map((t) => [r1(t.x), r1(t.y), r1(t.z)]), under, front: FRONT, lines,
      // the heights of the four corners of every tile, in the order of the rows
      corners: tiles.flatMap(([y, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => CORNERS.map(([u, v]) => { const [px, py] = spot(a + i + u - MX, y + v - MY); return Math.max(0, Math.round(Math.max(hAt(px, py), at(WAT, px, py)))); }))).flat(),
    },
  };
};
