/**
 * The bridge to Signal Isle: in the manner of the Brooklyn Bridge of 1883. Two towers of granite, each with two pointed
 * arches over the road, four main cables, hangers crossed by the fans of stays that run down from the tower tops, a steel
 * truss and a wooden promenade raised over the middle of the road. It is reckoned like the red bridge (straitBridge.ts):
 * along the bridge (u 0..1), across it (v -1..1) and up from the sea (z), so it stays right on every side of the map.
 */
import { shade, type RGB } from "./palette";
import type { StraitBridgeLook } from "./straitBridge";

type P = [number, number];
type At = (x: number, y: number) => { px: number; py: number };
type Spot = { x: number; y: number };

const HALF = 0.95, RISE = 27, TOWER = 122;
const T1 = 0.27, T2 = 0.73;
/** Half the thickness of a tower along the bridge, tiles, and its half width in v. */
const THICK = 0.42, WIDE = 1.32;
const GRANITE: RGB = [204, 184, 152], STEEL: RGB = [150, 136, 116], WIRE: RGB = [222, 220, 208], WOOD: RGB = [176, 130, 84];

const ease = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
const stretch = (scale: number) => Math.max(1, Math.min(1.6, 0.42 / scale));
export const stoneBridgeTop = (scale: number) => TOWER * stretch(scale);

/** Road over the sea at u. */
export const stoneRoadAt = (u: number, [a, b]: [number, number]) =>
  a + (b - a) * u + RISE * Math.min(ease(u / 0.22), ease((1 - u) / 0.22)) + 4 * Math.sin(Math.PI * u);

/** Main cable over the sea at u. */
function cableAt(u: number, ends: [number, number], top: number): number {
  const t = u > 0.5 ? 1 - u : u;
  if (t >= T1) {
    const low = stoneRoadAt(0.5, ends) + 8;
    return low + (top - low) * ((0.5 - t) / (0.5 - T1)) ** 2;
  }
  const foot = stoneRoadAt(u > 0.5 ? 1 : 0, ends) + 3, k = t / T1;
  return foot + (top - foot) * (0.7 * k + 0.3 * k * k);
}

/** Is a point of the map on the bridge: its road, or one of its towers? */
export function stoneBridgeHit(at: At, from: Spot, to: Spot, ends: [number, number], scale: number, wx: number, wy: number): boolean {
  const near = Math.max(11, 12 / scale);
  const spot = (u: number) => at(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u);
  for (const u of [T1, T2]) {
    const { px, py } = spot(u);
    if (Math.abs(wx - px) < near * 1.9 && wy < py + 10 && wy > py - stoneBridgeTop(scale)) return true;
  }
  const a = spot(0), z = spot(1), u = (wx - a.px) / (z.px - a.px);
  return u >= 0 && u <= 1 && Math.abs(wy - (a.py + (z.py - a.py) * u - stoneRoadAt(u, ends))) < near;
}

/** `built` 0..1: how much of it stands, from the shore of `from`; the rest is not drawn. */
export function drawStoneBridge(ctx: CanvasRenderingContext2D, at: At, from: Spot, to: Spot, look: StraitBridgeLook, built = 1) {
  const { scale, day, night, time, ends } = look;
  const k = 1 / scale;
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / len, uy = (to.y - from.y) / len;
  const top = stoneBridgeTop(scale);
  const road = (u: number) => stoneRoadAt(u, ends);
  const q = (u: number, v: number, z: number): P => {
    const { px, py } = at(from.x + ux * len * u - uy * HALF * v, from.y + uy * len * u + ux * HALF * v);
    return [px, py - z];
  };
  const path = (pts: P[]) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
  const poly = (pts: P[], fill: string) => { ctx.fillStyle = fill; path(pts); ctx.closePath(); ctx.fill(); };
  const line = (pts: P[], color: string, w: number, min = 0.7) => { ctx.strokeStyle = color; ctx.lineWidth = Math.max(w, min * k); path(pts); ctx.stroke(); };
  const lit = night ? Math.max(day, 0.66) : day;
  const stone = (f: number) => shade(GRANITE, lit, f);
  const steel = (f: number) => shade(STEEL, lit, f);
  const wire = (f: number) => shade(WIRE, lit, f);
  const us = Array.from({ length: 41 }, (_, i) => i / 40);
  const along = (v: number, z: (u: number) => number, list = us) => list.map((u) => q(u, v, z(u)));
  const detail = scale > 0.45, fine = scale > 0.9;
  const back = q(0.5, -1, 0)[1] < q(0.5, 1, 0)[1] ? -1 : 1, front = -back;
  // the face of a tower that looks at the viewer: towards the end of the bridge that is lower on the screen
  const near = q(1, 0, 0)[1] > q(0, 0, 0)[1] ? 1 : -1;
  const th = THICK / len;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (built < 1) {
    const a = q(-0.1, 0, 0), b = q(built, 0, 0);
    ctx.beginPath();
    ctx.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]) - top - 60, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]) + top + 120);
    ctx.clip();
  }

  const wet = us.filter((u) => u > 0.03 && u < 0.97);
  poly([...along(back, () => -5, wet), ...along(front, () => -5, wet).reverse()], night ? "rgba(2,8,24,0.4)" : "rgba(8,38,74,0.32)");

  // the approaches stand on walls of granite with round arches
  for (const u of [0.05, 0.1, 0.15, 0.85, 0.9, 0.95]) {
    for (const v of [back, front]) line([q(u, v * 0.8, -2), q(u, v * 0.8, road(u) - 4)], stone(v === back ? 0.62 : 0.9), 5.4, 0.7);
  }

  /** The face of a tower at u across the road, from z0 up, with its two pointed arches. */
  const gate = (u: number, z0: number, fill: string, holes: boolean) => {
    const r = road(u), spring = r + (top - r) * 0.42, tip = r + (top - r) * 0.72;
    ctx.fillStyle = fill;
    path([q(u, -WIDE, z0), q(u, WIDE, z0), q(u, WIDE * 0.95, top), q(u, -WIDE * 0.95, top)]);
    ctx.closePath();
    if (holes)
      for (const s of [-1, 1]) {
        const a = 0.2 * s, b = 1.02 * s, m = (a + b) / 2;
        ctx.moveTo(...q(u, a, r));
        ctx.lineTo(...q(u, a, spring));
        ctx.quadraticCurveTo(...q(u, a, spring + (tip - spring) * 0.72), ...q(u, m, tip));
        ctx.quadraticCurveTo(...q(u, b, spring + (tip - spring) * 0.72), ...q(u, b, spring));
        ctx.lineTo(...q(u, b, r));
        ctx.closePath();
      }
    ctx.fill("evenodd");
  };
  const side = (u: number, z0: number, z1: number, grow: number, f: number) =>
    poly([q(u - th * grow, front * WIDE, z0), q(u + th * grow, front * WIDE, z0), q(u + th * grow, front * WIDE * 0.95, z1), q(u - th * grow, front * WIDE * 0.95, z1)], stone(f));
  const courses = (u: number, z0: number, z1: number) => {
    if (!fine) return;
    for (let z = z0 + 5; z < z1; z += 5) {
      line([q(u - th, front * WIDE, z), q(u + th, front * WIDE, z)], stone(0.62), 0.35, 0);
      line([q(u + near * th, front * WIDE, z), q(u + near * th, front * 1.04, z)], stone(0.84), 0.35, 0);
    }
  };
  /** The foot of a tower, up to the road. */
  const base = (u: number) => {
    const r = road(u), [x, y] = q(u, 0, 0);
    ctx.fillStyle = night ? "rgba(170,210,240,0.14)" : "rgba(255,255,255,0.36)";
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 40, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    // the footing in the water, a little wider than the tower
    const b = (du: number, v: number, z: number) => q(u + du * th * 1.5, v * WIDE * 1.14, z);
    poly([b(near, -1, -3), b(near, 1, -3), b(near, 1, 8), b(near, -1, 8)], stone(0.86));
    poly([b(-1, front, -3), b(1, front, -3), b(1, front, 8), b(-1, front, 8)], stone(0.62));
    poly([b(-1, -1, 8), b(1, -1, 8), b(1, 1, 8), b(-1, 1, 8)], stone(1.1));
    gate(u - near * th, 8, stone(0.5), false);
    side(u, 8, r + 2, 1, 0.72);
    ctx.fillStyle = stone(1);
    poly([q(u + near * th, -WIDE, 8), q(u + near * th, WIDE, 8), q(u + near * th, WIDE, r), q(u + near * th, -WIDE, r)], stone(1));
    courses(u, 8, r);
  };
  const tower = (u: number) => {
    const r = road(u);
    for (let i = 0; i < 8; i++) gate(u + near * th * (-1 + i / 4), r, stone(0.46 + i * 0.012), true);
    side(u, r, top, 1, 0.74);
    gate(u + near * th, r, stone(1.04), true);
    courses(u, r, top * 0.97);
    if (detail) {
      // flat buttresses between and beside the arches
      for (const v of [-WIDE * 0.97, 0, WIDE * 0.97]) line([q(u + near * th, v, r + 1), q(u + near * th, v * 0.97, top - 9)], stone(1.16), 2.1, 0);
      line([q(u - near * th, front * WIDE * 0.99, r), q(u - near * th, front * WIDE * 0.96, top)], stone(0.62), 0.8, 0);
    }
    // the cornice, in two steps
    for (const [z0, z1, g, f] of [[top - 9, top - 4, 1.12, 0.94], [top - 2, top + 4, 1.3, 1.08]]) {
      const c = (du: number, v: number, z: number) => q(u + du * th * g, v * WIDE * (0.93 + (g - 1) * 0.35), z);
      poly([c(-1, front, z0), c(1, front, z0), c(1, front, z1), c(-1, front, z1)], stone(f * 0.74));
      poly([c(near, -1, z0), c(near, 1, z0), c(near, 1, z1), c(near, -1, z1)], stone(f));
      if (g > 1.2) poly([c(-1, -1, z1), c(1, -1, z1), c(1, 1, z1), c(-1, 1, z1)], stone(1.2));
    }
  };
  const cable = (v: number, main: boolean) => {
    const f = Math.sign(v) === back ? 0.74 : 1;
    if (detail && main) {
      const M = fine ? 60 : 36;
      for (let i = 1; i < M; i++) {
        const u = i / M, z = cableAt(u, ends, top - 2);
        if (Math.abs(u - T1) < 0.025 || Math.abs(u - T2) < 0.025 || z - road(u) < 2) continue;
        line([q(u, v, road(u)), q(u, v, z)], wire(f * 0.86), 0.4, 0.3);
      }
      // the stays: a fan from the top of each tower down to the road
      for (const t of [T1, T2])
        for (const way of [-1, 1])
          for (let i = 1; i <= 10; i++) {
            const u = t + way * i * 0.0195;
            line([q(t, v, top - 6), q(u, v, road(u))], wire(f * 0.92), 0.42, 0.3);
          }
    }
    line(along(v, (u) => cableAt(u, ends, top - 2), Array.from({ length: 101 }, (_, i) => i / 100)), wire(f), main ? 1.8 : 1.1, main ? 0.8 : 0.4);
    if (night && detail && main)
      for (let i = 1; i < 44; i++) {
        const [x, y] = q(i / 44, v, cableAt(i / 44, ends, top - 2));
        ctx.fillStyle = "rgba(226,240,255,0.95)";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.9, 0.7 * k), 0, Math.PI * 2);
        ctx.fill();
      }
  };

  if (night)
    for (const u of [T1, T2]) {
      const [x, y] = q(u, 0, top * 0.5), r = top * 0.7, g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,206,130,0.34)");
      g.addColorStop(1, "rgba(255,190,110,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

  const order = near > 0 ? [T1, T2] : [T2, T1];
  order.forEach(base);
  cable(back, true);

  // the steel truss, the road and the promenade
  const deep = (u: number) => 1.5 + 5 * Math.min(ease(u / 0.1), ease((1 - u) / 0.1));
  poly([...along(front, road), ...along(front, (u) => road(u) - deep(u)).reverse()], steel(0.56));
  if (detail)
    us.slice(0, -1).forEach((a, i) => {
      const b = us[i + 1];
      line([q(a, front, road(a) - 0.5), q(b, front, road(b) - deep(b))], steel(1.05), 0.6, 0.3);
      line([q(a, front, road(a) - deep(a)), q(b, front, road(b) - 0.5)], steel(1.05), 0.6, 0.3);
    });
  line(along(front, (u) => road(u) - deep(u)), steel(0.84), 1.1, 0.5);
  poly([...along(back, road), ...along(front, road).reverse()], shade([96, 98, 106], day));
  line(along(back, (u) => road(u) + 1.6), steel(0.9), 1.3, 0.5);
  if (detail) {
    const COLORS: RGB[] = [[244, 198, 62], [244, 246, 251], [52, 96, 170], [48, 52, 63], [186, 62, 52], [217, 221, 230]];
    for (let i = 0; i < 12; i++) {
      const way = i % 2 ? 1 : -1;
      const t = (((look.still ? 0 : time / 30000) * (0.85 + ((i * 7) % 5) * 0.07) + i * 0.377) % 1 + 1) % 1;
      const u = way > 0 ? t : 1 - t, v = way * 0.6, half = 0.0075;
      const [x0, y0] = q(u - half, v, road(u) + 1.6), [x1, y1] = q(u + half, v, road(u) + 1.6);
      line([[x0, y0 + 1], [x1, y1 + 1]], "rgba(0,0,0,0.35)", 3.4, 0);
      line([[x0, y0], [x1, y1]], shade(COLORS[i % COLORS.length], day), 3, 0);
      line([[x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3 - 1.4], [x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7 - 1.4]], shade([60, 80, 104], day), 1.9, 0);
    }
    poly([...along(0.17 * front, road), ...along(0.17 * front, (u) => road(u) + 3).reverse()], shade(WOOD, day, 0.6));
  }
  poly([...along(0.17 * back, (u) => road(u) + 3), ...along(0.17 * front, (u) => road(u) + 3).reverse()], shade(WOOD, day, 1.1));
  for (const v of [0.36 * back, 0.36 * front]) cable(v, false);
  order.forEach(tower);
  cable(front, true);
  line(along(front, (u) => road(u) + 1.8), steel(1.2), 1.3, 0.6);
  ctx.restore();
}
