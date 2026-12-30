/**
 * Expo Park: the public garden of the supporters on the water by the middle of the world, on plots of VoyageR.
 * Its land is described in expoLand.ts; the garden is drawn as a whole over the tiles.
 * The ten monuments (monuments.ts) stand in it from the first day; a name plate says whose each one is.
 */
import { drawWall } from "../hundred/art";
import { drawCrystalBridge, type ExpoUse } from "./expoGround";
import { BRIDGE, QUAY } from "./expoLand";
import { drawMonument, inPark, MONUMENTS, PARK, PARK_MID, PARK_ZOOM, type Monument, type MonumentId } from "./monuments";

export interface Spot { px: number; py: number }
/** Where a point of the world (tiles) is on the map picture, in the view of the moment. */
export type AtPoint = (x: number, y: number) => Spot;
type Tone = [number, number, number];

/** Side of a plot of the park (WATER_CELL of the generator). */
const WATER_CELL = 8;
const R2 = Math.SQRT2;
const rgb = (c: Tone, k = 1, a = 1) => `rgba(${c.map((v) => Math.min(255, Math.round(v * k))).join(",")},${a})`;

export const monumentSpots = (at: AtPoint): { m: Monument; px: number; py: number }[] =>
  MONUMENTS.map((m) => {
    const { px, py } = at(PARK_MID.x + m.dx, PARK_MID.y + m.dy);
    return { m, px, py: py - QUAY };
  }).sort((p, q) => p.py - q.py);

/** The wall of the 100 Founders of 2027 closes the avenue at its far end from the bridge. */
export const WALL_AT = { dx: 9.2, dy: 0 };
/** Narrow enough to stand between its two neighbours. */
export const WALL_ZOOM = 0.95;
export const wallSpot = (at: AtPoint): Spot => {
  const { px, py } = at(PARK_MID.x + WALL_AT.dx, PARK_MID.y + WALL_AT.dy);
  return { px, py: py - QUAY };
};

/** The near corner of the island, where its name stands. */
export const parkFront = (at: AtPoint): Spot =>
  [[PARK.x0, PARK.y0], [PARK.x1, PARK.y0], [PARK.x1, PARK.y1], [PARK.x0, PARK.y1]].map(([x, y]) => at(x, y)).reduce((a, b) => (b.py > a.py ? b : a));

/*
 * The far view and the middle one show ten monuments at once: each is drawn once per size and time of day, then copied.
 * Close up only a few are in sight, and they are drawn sharp.
 */
const SPRITE_MAX = 4;
const SIDE = 64;
const FOOT = 40;
const sprites = new Map<string, HTMLCanvasElement>();
function stamp(ctx: CanvasRenderingContext2D, m: Monument, px: number, py: number, night: boolean, density: number) {
  if (density > SPRITE_MAX) return drawMonument(ctx, m.id, px, py, night, PARK_ZOOM);
  const k = Math.max(0.25, 2 ** Math.ceil(Math.log2(density)));
  const key = `${m.id}|${night}|${k}`;
  const top = m.height + 24;
  let c = sprites.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = Math.ceil(SIDE * 2 * k);
    c.height = Math.ceil((top + FOOT) * k);
    const g = c.getContext("2d")!;
    g.scale(k, k);
    drawMonument(g, m.id, SIDE, top, night);
    sprites.set(key, c);
  }
  ctx.drawImage(c, px - SIDE * PARK_ZOOM, py - top * PARK_ZOOM, (c.width / k) * PARK_ZOOM, (c.height / k) * PARK_ZOOM);
}

/** Trees and lamps of the garden, in tiles from its middle. */
const COLUMNS = [-6.15, -2.05, 2.05, 6.15];
const CYPRESSES = COLUMNS.flatMap((x) => [[x, -5.2], [x, -3.9], [x, 3.9], [x, 5.2]]).concat([-9.9, 9.9].flatMap((x) => [[x, -5.4], [x, 5.4], [x, 2], [x, -2]]));
const BLOSSOMS = COLUMNS.flatMap((x) => [[x, -2.2], [x, 2.2]]);
const LAMPS = [-8.2, -4.1, 4.1, 8.2].flatMap((x) => [[x, -1.05], [x, 1.05]]);

/** Draws the island with everything on it. `density`: device pixels per map pixel; `detail`: near enough for trees and lamps. */
export function drawPark(ctx: CanvasRenderingContext2D, at: AtPoint, o: { night: boolean; winter: boolean; density: number; detail: boolean; selected: MonumentId | null; use?: ExpoUse; /** The crystal bridge is drawn with the park. */ bridge?: boolean; /** Numbers taken on the wall of the 100 Founders; null: no wall. */ wall?: ReadonlySet<number> | null }) {
  const { night, winter } = o;
  const dim = night ? 0.5 : 1;
  const q = (dx: number, dy: number, z = QUAY): [number, number] => {
    const { px, py } = at(PARK_MID.x + dx, PARK_MID.y + dy);
    return [px, py - z];
  };
  const poly = (pts: [number, number][], fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
  };
  const rect = (x0: number, y0: number, x1: number, y1: number, fill: string, z = QUAY) => poly([q(x0, y0, z), q(x1, y0, z), q(x1, y1, z), q(x0, y1, z)], fill);
  const disc = (dx: number, dy: number, r: number, fill: string, z = QUAY) => {
    const [x, y] = q(dx, dy, z);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 16 * R2, r * 8 * R2, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const w = (PARK.x1 - PARK.x0 + 1) / 2;
  const h = (PARK.y1 - PARK.y0 + 1) / 2;
  const STONE: Tone = [226, 212, 182];
  const PATH: Tone = [240, 226, 194];
  const LAWN: Tone = winter ? (night ? [186, 206, 246] : [222, 234, 236]) : [126, 182, 92];

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // shallow water around, then the quay wall on the two near sides
  rect(-w - 0.7, -h - 0.7, w + 0.7, h + 0.7, night ? "rgba(96,190,214,0.16)" : "rgba(150,236,232,0.35)", 0);
  const ring: [number, number][] = [[-w, -h], [w, -h], [w, h], [-w, h]];
  const low = ring.map(([x, y]) => q(x, y, -1));
  const front = low.indexOf(low.reduce((a, b) => (b[1] > a[1] ? b : a)));
  for (const step of [1, 3]) {
    const [a, b] = [ring[front], ring[(front + step) % 4]];
    const left = q(b[0], b[1])[0] < q(a[0], a[1])[0];
    poly([q(a[0], a[1], -1), q(b[0], b[1], -1), q(b[0], b[1]), q(a[0], a[1])], rgb(STONE, (left ? 0.82 : 0.62) * dim));
  }
  rect(-w, -h, w, h, rgb(STONE, dim));
  rect(-w + 0.32, -h + 0.32, w - 0.32, h - 0.32, rgb(LAWN, 0.86 * dim));
  rect(-w + 0.5, -h + 0.5, w - 0.5, h - 0.5, rgb(LAWN, dim));
  // the avenue, the cross paths and a round terrace for every monument
  rect(-w + 0.32, -0.8, w - 0.32, 0.8, rgb(PATH, 0.84 * dim));
  rect(-w + 0.32, -0.68, w - 0.32, 0.68, rgb(PATH, dim));
  for (const m of MONUMENTS) {
    const s = Math.sign(m.dy);
    rect(m.dx - 0.42, Math.min(0, s * 3), m.dx + 0.42, Math.max(0, s * 3), rgb(PATH, dim));
    disc(m.dx, m.dy, 1.55, rgb(PATH, 0.84 * dim));
    disc(m.dx, m.dy, 1.43, rgb(PATH, 0.97 * dim));
  }
  disc(0, 0, 1.45, rgb(PATH, 0.84 * dim));
  disc(0, 0, 1.33, rgb(PATH, dim));

  // the borders of the plots, as on any land
  if (o.use)
    for (let y = PARK.y0; y <= PARK.y1; y++) for (let x = PARK.x0; x <= PARK.x1; x++)
      for (const along of [true, false]) {
        if ((along ? y : x) % WATER_CELL || (along ? y === PARK.y0 : x === PARK.x0)) continue;
        const [dx, dy] = [x - 0.5 - PARK_MID.x, y - 0.5 - PARK_MID.y], a = q(dx, dy), b = along ? q(dx + 1, dy) : q(dx, dy + 1);
        for (const [c, width] of [["rgba(20,40,24,0.35)", 2], [o.use.border(x, y, along), 1.1]] as const) {
          ctx.strokeStyle = c;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
      }

  const spots = (o.use?.spots ?? []).filter((s) => inPark(s.dx + PARK_MID.x, s.dy + PARK_MID.y));
  const items: { y: number; draw: () => void }[] = monumentSpots(at).map(({ m, px, py }) => ({
    y: py,
    draw: () => {
      if (o.selected === m.id) {
        ctx.strokeStyle = "rgba(160,250,255,0.95)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(px, py, 1.55 * 16 * R2, 1.55 * 8 * R2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      stamp(ctx, m, px, py, night, o.density * PARK_ZOOM);
    },
  }));
  if (o.wall) {
    const { px, py } = wallSpot(at);
    const taken = o.wall;
    items.push({ y: py, draw: () => drawWall(ctx, px, py, { taken, night, zoom: WALL_ZOOM }) });
  }
  // fields lie flat, so everything on the next tile stands in front of them
  for (const s of spots) {
    const [x, y] = q(s.dx, s.dy);
    items.push({ y: s.house ? y : y - 7.5, draw: () => s.draw(ctx, x, y) });
  }
  if (o.bridge) items.push({ y: q((BRIDGE.from.x + BRIDGE.to.x) / 2, BRIDGE.to.y)[1], draw: () => drawCrystalBridge(ctx, at, night) });
  if (o.detail) {
    const put = (list: number[][], draw: (x: number, y: number) => void) => list.forEach(([dx, dy]) => {
      if (spots.some((s) => Math.abs(s.dx - dx) < 0.62 && Math.abs(s.dy - dy) < 0.62)) return;
      const [x, y] = q(dx, dy);
      items.push({ y, draw: () => draw(x, y) });
    });
    const blob = (x: number, y: number, rx: number, ry: number, c: Tone, k = 1) => {
      ctx.fillStyle = rgb(c, k * (night ? 0.55 : 1));
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    const foot = (x: number, y: number, r: number) => {
      ctx.fillStyle = "rgba(20,40,30,0.22)";
      ctx.beginPath();
      ctx.ellipse(x + 1.5, y + 0.5, r, r / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    put(CYPRESSES, (x, y) => {
      foot(x, y, 5);
      blob(x, y - 11, 3.7, 11, [54, 112, 72]);
      blob(x - 1.1, y - 13, 1.7, 8, [92, 156, 98]);
      if (winter) blob(x - 0.6, y - 19, 1.9, 3, [244, 250, 252]);
    });
    put(BLOSSOMS, (x, y) => {
      foot(x, y, 6);
      ctx.fillStyle = rgb([112, 78, 58], dim);
      ctx.fillRect(x - 0.7, y - 7, 1.4, 7);
      const c: Tone = winter ? [236, 242, 246] : [240, 166, 186];
      blob(x - 2.8, y - 9, 4, 3.4, c, 0.9);
      blob(x + 2.8, y - 9.4, 4, 3.4, c, 0.82);
      blob(x, y - 12, 4.6, 3.8, c, 1.04);
    });
    put(LAMPS, (x, y) => {
      ctx.fillStyle = rgb([70, 74, 86], night ? 0.8 : 1);
      ctx.fillRect(x - 0.35, y - 11, 0.7, 11);
      if (night) {
        const g = ctx.createRadialGradient(x, y - 11.6, 0, x, y - 11.6, 13);
        g.addColorStop(0, "rgba(255,222,140,0.75)");
        g.addColorStop(1, "rgba(255,222,140,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - 13, y - 25, 26, 26);
      }
      ctx.fillStyle = night ? "rgb(255,240,190)" : "rgb(255,250,232)";
      ctx.beginPath();
      ctx.arc(x, y - 11.8, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
    // the fountain in the middle of the avenue
    put([[0, 0]], (x, y) => {
      const bowl = (r: number, z: number, c: string) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.ellipse(x, y - z, r, r / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      bowl(17, 0, rgb(STONE, 0.7 * dim));
      bowl(17, 2.5, rgb(STONE, 1.02 * dim));
      bowl(15, 2.5, night ? "rgb(60,150,184)" : "rgb(112,206,222)");
      ctx.fillStyle = rgb(STONE, 0.9 * dim);
      ctx.fillRect(x - 1.4, y - 12, 2.8, 9);
      bowl(6, 12, rgb(STONE, 1.04 * dim));
      bowl(5, 12.4, night ? "rgb(110,200,226)" : "rgb(168,232,240)");
      ctx.strokeStyle = "rgba(236,252,255,0.85)";
      ctx.lineWidth = 0.8;
      for (const s of [-1, -0.5, 0.5, 1]) {
        ctx.beginPath();
        ctx.moveTo(x, y - 13);
        ctx.quadraticCurveTo(x + s * 5, y - 24, x + s * 10, y - 3 + Math.abs(s) * 0.5);
        ctx.stroke();
      }
    });
  }
  items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());
  ctx.restore();
}
