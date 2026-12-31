/**
 * The Bridge to Terra Incognita once it stands: a suspension bridge in the manner of the Golden Gate,
 * red-orange towers with stepped portals, two main cables with their hangers and a road on a truss.
 * Everything is reckoned along the bridge (u 0..1), across it (v -1..1) and up from the sea (z), so it
 * stays right whichever way the map is turned.
 */
import { shade, type RGB } from "./palette";

type P = [number, number];
export interface StraitBridgeLook {
  /** Zoom of the map: far out the lines keep a visible width, close up the small parts appear. */
  scale: number;
  /** Daylight 0..1, as the ground is shaded. */
  day: number;
  night: boolean;
  time: number;
  /** No moving parts (the resident asked for less motion). */
  still?: boolean;
  /** Height of the ground at both ends, world pixels. */
  ends: [number, number];
}

/** Half the width of the road, tiles; how high it runs over the shores, and how high the towers stand. */
const HALF = 0.62, RISE = 24, TOWER = 118;
/** Where the two towers stand along the bridge. */
const T1 = 0.23, T2 = 0.77;
const RED: RGB = [214, 72, 44];
const CONCRETE: RGB = [186, 180, 168];

const ease = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };

/** Far out the towers are drawn taller, so that the bridge is still seen as a bridge. */
const stretch = (scale: number) => Math.max(1, Math.min(1.7, 0.45 / scale));

/** Top of the towers over the sea, world pixels: the sign of the bridge hangs above it. */
export const straitBridgeTop = (scale: number) => TOWER * stretch(scale);

/** Road over the sea at u: up from one shore, a gentle crown over the strait, down to the other. */
export const roadAt = (u: number, [a, b]: [number, number]) =>
  a + (b - a) * u + RISE * Math.min(ease(u / 0.2), ease((1 - u) / 0.2)) + 3 * Math.sin(Math.PI * u);

/** Main cable over the sea at u: from the anchorage up to a tower, down to the middle, and the same again. */
export function cableAt(u: number, ends: [number, number], top: number): number {
  const t = u > 0.5 ? 1 - u : u;
  if (t >= T1) {
    const low = roadAt(0.5, ends) + 7;
    return low + (top - low) * ((0.5 - t) / (0.5 - T1)) ** 2;
  }
  const foot = roadAt(u > 0.5 ? 1 : 0, ends) + 3;
  const k = t / T1;
  return foot + (top - foot) * (0.72 * k + 0.28 * k * k);
}

/** Is a point of the map (world pixels) on the finished bridge: its road, or one of its towers? */
export function straitBridgeHit(
  at: (x: number, y: number) => { px: number; py: number },
  from: { x: number; y: number },
  to: { x: number; y: number },
  ends: [number, number],
  scale: number,
  wx: number,
  wy: number,
): boolean {
  const near = Math.max(9, 12 / scale);
  const spot = (u: number) => at(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u);
  for (const u of [T1, T2]) {
    const { px, py } = spot(u);
    if (Math.abs(wx - px) < near * 1.5 && wy < py + 8 && wy > py - straitBridgeTop(scale)) return true;
  }
  const a = spot(0), z = spot(1);
  const u = (wx - a.px) / (z.px - a.px);
  return u >= 0 && u <= 1 && Math.abs(wy - (a.py + (z.py - a.py) * u - roadAt(u, ends))) < near;
}

export function drawStraitBridge(
  ctx: CanvasRenderingContext2D,
  at: (x: number, y: number) => { px: number; py: number },
  from: { x: number; y: number },
  to: { x: number; y: number },
  look: StraitBridgeLook,
) {
  const { scale, day, night, time, ends } = look;
  const k = 1 / scale;
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / len, uy = (to.y - from.y) / len;
  const top = straitBridgeTop(scale);
  const road = (u: number) => roadAt(u, ends);
  const q = (u: number, v: number, z: number): P => {
    const { px, py } = at(from.x + ux * len * u - uy * HALF * v, from.y + uy * len * u + ux * HALF * v);
    return [px, py - z];
  };
  const path = (pts: P[]) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  };
  const poly = (pts: P[], fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    path(pts);
    ctx.closePath();
    ctx.fill();
  };
  /** A line `w` world pixels wide, never thinner than `min` pixels of the screen. */
  const line = (pts: P[], color: string, w: number, min = 0.7) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(w, min * k);
    path(pts);
    ctx.stroke();
  };
  // the towers keep their colour at night: they are floodlit
  const lit = night ? Math.max(day, 0.74) : day;
  const red = (f: number) => shade(RED, lit, f);
  const stone = (f: number) => shade(CONCRETE, day, f);
  const N = 34;
  const us = Array.from({ length: N + 1 }, (_, i) => i / N);
  const along = (v: number, z: (u: number) => number, list = us) => list.map((u) => q(u, v, z(u)));
  const detail = scale > 0.45, fine = scale > 0.9;
  // the side of the bridge that is farther from the viewer goes first
  const back = q(0.5, -1, 0)[1] < q(0.5, 1, 0)[1] ? -1 : 1, front = -back;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // shadow of the road and glimmer of the towers on the water
  const wet = us.filter((u) => u > 0.03 && u < 0.97);
  poly([...along(back, () => -5, wet), ...along(front, () => -5, wet).reverse()], night ? "rgba(2,8,24,0.4)" : "rgba(8,38,74,0.32)");
  if (detail) {
    for (const u of [T1, T2]) {
      const [x, y] = q(u, 0, 0);
      for (let i = 0; i < 9; i++) {
        const sway = look.still ? 0 : Math.sin(time / 700 + i * 1.3) * 1.6;
        const w = 9 - i * 0.6;
        ctx.fillStyle = night ? `rgba(255,150,90,${0.34 - i * 0.034})` : `rgba(206,78,52,${0.2 - i * 0.02})`;
        ctx.fillRect(x - w + sway, y + 9 + i * 4.2, w * 2, 2);
      }
    }
  }

  // concrete piers of the approaches
  for (const u of [0.06, 0.115, 0.17, 0.83, 0.885, 0.94]) {
    for (const v of [back, front]) line([q(u, v * 0.7, 0), q(u, v * 0.7, road(u) - 4)], stone(v === back ? 0.68 : 0.9), 3.2, 0.6);
  }
  // each tower stands on a block of concrete in the water
  for (const u of [T1, T2]) {
    const r = 11, h = 7;
    const [x, y] = q(u, 0, 0);
    const oval = (cy: number, rx: number, fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(x, cy, rx, rx * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    oval(y + 1, r * 1.65, night ? "rgba(170,210,240,0.14)" : "rgba(255,255,255,0.35)");
    oval(y, r * 1.4, stone(0.62));
    ctx.fillRect(x - r * 1.4, y - h, r * 2.8, h);
    oval(y - h, r * 1.4, stone(1));
  }

  /** One leg of a tower, in steps that grow slimmer upwards: a lit face and a shaded one. */
  const leg = (u: number, v: number) => {
    const steps: [number, number, number][] = [[0, 0.4, 4.6], [0.4, 0.62, 4], [0.62, 0.81, 3.4], [0.81, 1, 2.8]];
    steps.forEach(([a, b, w0], i) => {
      const z0 = i ? top * a : 5, z1 = top * b;
      const w = Math.max(w0, 0.95 * k);
      const [x, y] = q(u, v, 0);
      poly([[x - w, y - z0], [x - w, y - z1], [x, y - z1 + w * 0.5], [x, y - z0 + w * 0.5]], red(v === back ? 0.78 : 1.06));
      poly([[x, y - z0 + w * 0.5], [x, y - z1 + w * 0.5], [x + w, y - z1], [x + w, y - z0]], red(v === back ? 0.56 : 0.76));
      poly([[x - w, y - z1], [x, y - z1 - w * 0.5], [x + w, y - z1], [x, y - z1 + w * 0.5]], red(1.2));
      // the grooves that make the towers of the Golden Gate look so tall
      if (fine) line([[x - w * 0.5, y - z0 + w * 0.2], [x - w * 0.5, y - z1 + w * 0.3]], red(v === back ? 0.66 : 0.88), 0.5, 0);
    });
  };
  /** A beam between the two legs, from height z0 to z1. */
  const beam = (u: number, z0: number, z1: number, f: number) => {
    poly([q(u, back, z0), q(u, front, z0), q(u, front, z1), q(u, back, z1)], red(f));
    line([q(u, back, z1), q(u, front, z1)], red(1.22), 0.8, 0.4);
  };
  const cable = (v: number) => {
    const f = v === back ? 0.74 : 1.08;
    if (detail) {
      // hangers, evenly along the road, none at the towers
      const M = fine ? 52 : 34;
      for (let i = 2; i < M - 1; i++) {
        const u = i / M;
        if (Math.abs(u - T1) < 0.012 || Math.abs(u - T2) < 0.012) continue;
        const z = cableAt(u, ends, top);
        if (z - road(u) > 2) line([q(u, v, road(u)), q(u, v, z)], red(v === back ? 0.7 : 0.98), 0.55, 0.45);
      }
    }
    line(along(v, (u) => cableAt(u, ends, top), Array.from({ length: 101 }, (_, i) => i / 100)), red(f), 1.9, v === back ? 0.7 : 1);
    if (night && detail) {
      for (let i = 1; i < 40; i++) {
        const [x, y] = q(i / 40, v, cableAt(i / 40, ends, top));
        ctx.fillStyle = "rgba(255,226,160,0.95)";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.9, 0.7 * k), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  if (night) {
    // floodlight on the towers
    for (const u of [T1, T2]) {
      const [x, y] = q(u, 0, top * 0.55);
      const r = top * 0.62;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,140,70,0.34)");
      g.addColorStop(1, "rgba(255,120,60,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  for (const u of [T1, T2]) {
    leg(u, back);
    beam(u, road(u) * 0.36, road(u) * 0.52, 0.72);
  }
  cable(back);

  // the truss under the road, then the road itself
  // it thins out where the road meets the shore
  const deep = (u: number) => 1.5 + 5 * Math.min(ease(u / 0.1), ease((1 - u) / 0.1));
  poly([...along(front, (u) => road(u)), ...along(front, (u) => road(u) - deep(u)).reverse()], red(0.62));
  if (detail) {
    for (let i = 0; i < N; i++) {
      const [a, b] = [us[i], us[i + 1]];
      const up = i % 2 === 0;
      line([q(a, front, road(a) - (up ? deep(a) : 0.6)), q(b, front, road(b) - (up ? 0.6 : deep(b)))], red(1), 0.7, 0.35);
    }
  }
  line(along(front, (u) => road(u) - deep(u)), red(0.86), 1.1, 0.5);
  poly([...along(back, road), ...along(front, road).reverse()], shade([92, 94, 104], day, 1));
  line(along(0, road), night ? "rgba(255,214,120,0.75)" : "rgba(255,226,140,0.95)", 0.7, detail ? 0.35 : 0);
  line(along(back, (u) => road(u) + 1.4), red(0.84), 1.2, 0.5);

  if (detail) {
    // cars, keeping to their own side of the road
    const COLORS = ["#f4f6fb", "#2f6fd6", "#f2c037", "#30343f", "#3aa77a", "#d9dde6"];
    for (let i = 0; i < 12; i++) {
      const way = i % 2 ? 1 : -1;
      const t = (((look.still ? 0 : time / 26000) * (0.85 + ((i * 7) % 5) * 0.07) + i * 0.377) % 1 + 1) % 1;
      const u = way > 0 ? t : 1 - t;
      const v = way * 0.45, half = 0.0085;
      const [x0, y0] = q(u - half, v, road(u) + 1.6), [x1, y1] = q(u + half, v, road(u) + 1.6);
      line([[x0, y0 + 1], [x1, y1 + 1]], "rgba(0,0,0,0.35)", 3.4, 0);
      line([[x0, y0], [x1, y1]], shade(hex(COLORS[i % COLORS.length]), day, 1), 3, 0);
      line([[x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3 - 1.4], [x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7 - 1.4]], shade([60, 80, 104], day, 1), 1.9, 0);
      if (night) {
        const [hx, hy] = way > 0 ? [x1, y1] : [x0, y0];
        ctx.fillStyle = "rgba(255,244,200,0.95)";
        ctx.beginPath();
        ctx.arc(hx, hy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // the portals of the towers over the road: stepped beams, the topmost the deepest
  for (const u of [T1, T2]) {
    const r = road(u);
    beam(u, r + 17, r + 24, 0.9);
    beam(u, top * 0.58, top * 0.64, 0.9);
    beam(u, top * 0.775, top * 0.83, 0.94);
    beam(u, top * 0.93, top * 0.99, 1);
    leg(u, front);
  }
  cable(front);
  line(along(front, (u) => road(u) + 1.6), red(1.14), 1.4, 0.7);

  // a red beacon on every tower
  const on = look.still || Math.sin(time / 420) > -0.2;
  if (night && on) {
    for (const u of [T1, T2]) {
      const [x, y] = q(u, 0, top + 5);
      const r = Math.max(7, 4 * k);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,90,80,1)");
      g.addColorStop(0.25, "rgba(255,60,60,0.7)");
      g.addColorStop(1, "rgba(255,40,40,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  ctx.restore();
}

const hex = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as RGB;
