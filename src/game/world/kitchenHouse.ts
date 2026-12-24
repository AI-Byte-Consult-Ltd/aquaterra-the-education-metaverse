/**
 * The Harbour Kitchen house: a small cedar home with a living attic, white trims and a stone base. Its wide
 * kitchen window, the terrace and the bench for two always look at the nearest water, whatever the plot.
 * Drawn on the same tile and with the same calls as the other cottages (cottages.ts), in far more detail.
 */
import { BULBS, drawFir, snowed } from "../winter/draw";
import { tileAt } from "./tiles";
import type { Plot, World } from "./generator";
import { shade, type RGB } from "./palette";

/** Its design number in the building catalogue. Below 100,000, so it is a design of the founding catalogue on the server too. */
export const KITCHEN_DESIGN = 90001;

/** Quarter turns that bring the local +v side (the kitchen) to a side of the tile. */
const TURN_OF: Record<string, number> = { "0,1": 0, "-1,0": 1, "0,-1": 2, "1,0": 3 };

/** Which way the kitchen looks from this plot: towards the nearest sea, lake or river (quarter turns). */
export function kitchenFace(world: World, plot: Plot, isWater: (i: number) => boolean): number {
  const n = world.size;
  const { x, y } = plot.anchor;
  let best = 0;
  let near = Infinity;
  for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    // a widening strip in front of the window: water straight ahead counts as nearer than water aside
    for (let k = 1; k <= 40 && k < near; k++) {
      const wide = Math.floor(k / 3);
      for (let s = -wide; s <= wide; s++) {
        const xx = x + dx * k + dy * s;
        const yy = y + dy * k + dx * s;
        const i = tileAt(n, xx, yy);
        if (i < 0 || !isWater(i)) continue;
        const d = Math.hypot(k, s);
        if (d < near) {
          near = d;
          best = TURN_OF[`${dx},${dy}`];
        }
      }
    }
  }
  return best;
}

const CEDAR: RGB = [184, 122, 78];
const STONE: RGB = [148, 146, 140];
const WHITE: RGB = [246, 243, 234];
const ROOF: RGB = [58, 62, 72];
const DOOR: RGB = [44, 98, 104];
const DECK: RGB = [172, 128, 88];

const U0 = -0.35, U1 = 0.35, V0 = -0.33, V1 = 0.07;
const VM = (V0 + V1) / 2;
const HALF = (V1 - V0) / 2;
/** Heights in px at scale 1: stone base, eaves, ridge above the eaves. */
const BASE = 1.8, TOP = 11.4, RISE = 6.8;
const T0 = V1, T1 = 0.33; // terrace

type Pt = [number, number];

export function drawKitchenHouse(ctx: CanvasRenderingContext2D, px: number, py: number, tw: number, th: number, turn: number, day: number, winter: boolean, ribbon?: string) {
  const hw = tw / 2;
  const hh = th / 2;
  const q = ((turn % 4) + 4) % 4;
  const night = day < 0.5;
  const rot = (u: number, v: number): Pt => {
    for (let k = 0; k < q; k++) [u, v] = [-v, u];
    return [u, v];
  };
  const P = (u: number, v: number, z: number): Pt => {
    const [a, b] = rot(u, v);
    return [px + (a - b) * hw, py + (a + b) * hh - z];
  };
  const poly = (pts: Pt[], fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
  };
  const line = (pts: Pt[], stroke: string, w: number) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.stroke();
  };
  const glow = (x: number, y: number, r: number, rgb: string, a: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  /** Light on a side whose outward direction is (nu, nv): 0 hidden, else the shade of a left or right face. */
  const lit = (nu: number, nv: number) => {
    const [a, b] = rot(nu, nv);
    return b > 0.5 ? 0.98 : a > 0.5 ? 0.76 : 0;
  };
  const c = (rgb: RGB, k: number) => shade(rgb, day, k);
  const snowy = (rgb: RGB, k: number): RGB => (winter ? snowed(rgb, k) : rgb);

  /** An upright box; only the sides that face the viewer are drawn. */
  const box = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, rgb: RGB, top: RGB = rgb) => {
    const sides: [number, number, Pt, Pt][] = [
      [0, 1, [u0, v1], [u1, v1]], [1, 0, [u1, v1], [u1, v0]], [0, -1, [u1, v0], [u0, v0]], [-1, 0, [u0, v0], [u0, v1]],
    ];
    for (const [nu, nv, a, b] of sides) {
      const k = lit(nu, nv);
      if (k) poly([P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)], c(rgb, k * 0.94));
    }
    poly([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], c(top, 1));
  };

  /** Draw on a wall as on paper: x runs left to right as seen from outside, y up from the ground, both in px. */
  const wall = (a: Pt, b: Pt, w: number, f: () => void) => {
    const o = P(a[0], a[1], 0);
    const e = P(b[0], b[1], 0);
    ctx.save();
    ctx.transform((e[0] - o[0]) / w, (e[1] - o[1]) / w, 0, -1, o[0], o[1]);
    f();
    ctx.restore();
  };
  const rect = (x: number, y: number, w: number, h: number, fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };

  /** Stone base and lapped cedar boards with white corner boards. */
  const cladding = (w: number, k: number, gable: boolean) => {
    rect(0, 0, w, BASE, c(STONE, k * 0.92));
    ctx.fillStyle = c([112, 110, 106], k);
    for (let x = 0.8, j = 0; x < w; x += 1.5, j++) ctx.fillRect(x, j % 2 ? 0 : BASE / 2, 0.16, BASE / 2);
    ctx.fillRect(0, BASE / 2 - 0.08, w, 0.16);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, BASE);
    ctx.lineTo(w, BASE);
    ctx.lineTo(w, TOP);
    if (gable) ctx.lineTo(w / 2, TOP + RISE);
    ctx.lineTo(0, TOP);
    ctx.closePath();
    ctx.clip();
    rect(0, BASE, w, TOP + RISE, c(CEDAR, k));
    for (let y = BASE + 0.9, j = 0; y < TOP + RISE; y += 0.9, j++) {
      // the shadow under each board, and boards of slightly different wood
      if (j % 3 === 1) rect(0, y, w, 0.9, `rgba(${j % 2 ? "255,214,160" : "70,34,16"},0.10)`);
      rect(0, y, w, 0.17, "rgba(48,24,12,0.42)");
    }
    ctx.restore();
    rect(0, BASE, 0.5, TOP - BASE, c(WHITE, k));
    rect(w - 0.5, BASE, 0.5, TOP - BASE, c(WHITE, k));
    rect(0, BASE - 0.1, w, 0.35, c(WHITE, k * 0.96));
  };
  const glass = (k: number) => (night ? `rgb(${[255, 205, 122].map((x) => Math.round(x * (0.72 + 0.28 * k))).join(",")})` : c([116, 156, 178], k));
  /** A white-framed window with `cols` × `rows` panes and a sill. */
  const window_ = (x: number, y: number, w: number, h: number, cols: number, rows: number, k: number) => {
    rect(x - 0.45, y - 0.45, w + 0.9, h + 0.9, c(WHITE, k));
    rect(x, y, w, h, glass(k));
    if (!night) {
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.15, y);
      ctx.lineTo(x + w * 0.45, y);
      ctx.lineTo(x + w * 0.8, y + h);
      ctx.lineTo(x + w * 0.5, y + h);
      ctx.fill();
    }
    ctx.fillStyle = c(WHITE, k);
    for (let i = 1; i < cols; i++) ctx.fillRect(x + (w * i) / cols - 0.12, y, 0.24, h);
    for (let i = 1; i < rows; i++) ctx.fillRect(x, y + (h * i) / rows - 0.12, w, 0.24);
    rect(x - 0.7, y - 0.75, w + 1.4, 0.4, c(snowy(WHITE, 0.5), k));
  };

  /** The kitchen behind the wide window: worktop, shelf with cups, a lamp and a kettle with steam. */
  const kitchen = (x: number, y: number, w: number, h: number, k: number) => {
    rect(x - 0.55, y - 0.55, w + 1.1, h + 1.1, c(WHITE, k));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const back = ctx.createLinearGradient(0, y, 0, y + h);
    if (night) {
      back.addColorStop(0, "rgb(232,160,84)");
      back.addColorStop(1, "rgb(255,222,150)");
    } else {
      back.addColorStop(0, c([204, 168, 124], k));
      back.addColorStop(1, c([236, 208, 164], k));
    }
    rect(x, y, w, h, back);
    const dark = night ? "rgb(110,62,34)" : c([112, 76, 50], k);
    // tiles behind the worktop
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = 0; i < 9; i++) ctx.fillRect(x + (w * i) / 9 + 0.1, y + 1, w / 9 - 0.2, 0.55);
    // shelf with cups
    const sy = y + h * 0.62;
    rect(x + w * 0.05, sy, w * 0.36, 0.26, dark);
    ["#f7f4ea", "#5aa7a7", "#d9674e", "#f2c14e"].forEach((col, i) => {
      const cx = x + w * (0.08 + i * 0.085);
      rect(cx, sy + 0.26, 0.6, 0.62, col);
      rect(cx + 0.6, sy + 0.42, 0.2, 0.26, col);
    });
    // worktop and the kettle
    rect(x, y, w, 0.95, dark);
    rect(x, y + 0.75, w, 0.3, night ? "rgb(250,236,206)" : c([240, 232, 214], k));
    const kx = x + w * 0.76;
    const ky = y + 1.05;
    ctx.fillStyle = night ? "rgb(150,44,30)" : c([192, 58, 40], k);
    ctx.beginPath();
    ctx.ellipse(kx, ky + 0.62, 0.85, 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(kx - 0.6, ky + 0.5);
    ctx.lineTo(kx - 1.5, ky + 1.25);
    ctx.lineTo(kx - 1.2, ky + 1.35);
    ctx.lineTo(kx - 0.4, ky + 1);
    ctx.fill();
    ctx.strokeStyle = "rgb(40,30,28)";
    ctx.lineWidth = 0.18;
    ctx.beginPath();
    ctx.arc(kx, ky + 1.15, 0.58, 0, Math.PI);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 0.24;
    ctx.beginPath();
    ctx.moveTo(kx - 1.45, ky + 1.5);
    ctx.bezierCurveTo(kx - 2, ky + 2.1, kx - 0.9, ky + 2.5, kx - 1.5, ky + 3.3);
    ctx.stroke();
    // the lamp over the worktop
    const lx = x + w * 0.54;
    rect(lx - 0.06, y + h * 0.76, 0.12, h * 0.24, dark);
    ctx.fillStyle = "rgb(52,92,96)";
    ctx.beginPath();
    ctx.moveTo(lx - 0.95, y + h * 0.62);
    ctx.lineTo(lx + 0.95, y + h * 0.62);
    ctx.lineTo(lx + 0.3, y + h * 0.78);
    ctx.lineTo(lx - 0.3, y + h * 0.78);
    ctx.fill();
    glow(lx, y + h * 0.58, 2.6, "255,244,200", night ? 0.95 : 0.55);
    // a glint on the glass
    if (!night) {
      ctx.fillStyle = "rgba(220,240,255,0.22)";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.02, y);
      ctx.lineTo(x + w * 0.2, y);
      ctx.lineTo(x + w * 0.46, y + h);
      ctx.lineTo(x + w * 0.28, y + h);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = c(WHITE, k);
    for (const s of [1 / 3, 2 / 3]) ctx.fillRect(x + w * s - 0.13, y, 0.26, h);
    // window box with flowers, or snow on it in winter
    rect(x - 0.4, y - 1.15, w + 0.8, 0.7, c([120, 78, 50], k));
    for (let i = 0; i < 11; i++) rect(x + (w * i) / 11, y - 0.55, 0.6, 0.45, winter ? c([244, 248, 255], k) : ["#e85d75", "#f7c548", "#6fae5a"][i % 3]);
  };

  /** A hand lantern with its owner's ribbon tied on the handle, hung at (x, y) of a wall. */
  const wallLantern = (x: number, y: number) => {
    rect(x - 0.1, y + 1.5, 1, 0.16, "rgb(40,38,40)");
    glow(x, y + 0.5, night ? 3.6 : 1.8, "255,206,104", night ? 0.8 : 0.5);
    rect(x - 0.45, y, 0.9, 1.2, "rgb(40,38,40)");
    rect(x - 0.28, y + 0.18, 0.56, 0.84, "rgb(255,222,130)");
    ctx.fillStyle = ribbon ?? "#f4ead2";
    ctx.beginPath();
    ctx.moveTo(x, y + 1.4);
    ctx.lineTo(x - 0.75, y + 1.8);
    ctx.lineTo(x - 0.7, y + 1.1);
    ctx.lineTo(x, y + 1.4);
    ctx.lineTo(x + 0.75, y + 1.8);
    ctx.lineTo(x + 0.7, y + 1.1);
    ctx.fill();
    rect(x + 0.1, y + 0.1, 0.26, 1.2, ribbon ?? "#f4ead2");
  };

  const W_LONG = 12.6;
  const W_SIDE = 7.2;

  // ---- ground: soft shadow, a stepping-stone path
  poly([P(U0 - 0.03, V0 - 0.02, 0.1), P(U1 + 0.08, V0 - 0.02, 0.1), P(U1 + 0.08, T1 + 0.05, 0.1), P(U0 - 0.03, T1 + 0.05, 0.1)], "rgba(10,16,30,0.24)");
  const shrub = (u: number, v: number, r: number) => {
    const s = P(u, v, 0);
    ctx.fillStyle = c([44, 96, 54], 1);
    ctx.beginPath();
    ctx.arc(s[0], s[1] - r * 0.7, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c(snowy([92, 152, 78], 0.75), 1);
    ctx.beginPath();
    ctx.arc(s[0] - r * 0.2, s[1] - r * 1.05, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  };
  const greens: [number, number, number][] = [[-0.42, -0.36, 2], [0.42, -0.3, 2.2], [0.41, -0.08, 1.6], [-0.43, 0, 1.7], [-0.1, -0.42, 1.6], [0.15, -0.41, 1.9]];
  const depth = (u: number, v: number) => {
    const [a, b] = rot(u, v);
    return a + b;
  };
  const middle = depth(0, VM);
  greens.filter(([u, v]) => depth(u, v) < middle).forEach((g) => shrub(...g));

  /** Terrace towards the water: deck, railing, bench for two, steps down. */
  const terrace = () => {
    const front = lit(0, 1) > 0;
    const rail = (a: Pt, b: Pt) => {
      const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.062));
      const w = c(WHITE, 0.96);
      ctx.strokeStyle = w;
      ctx.lineWidth = 0.28;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = a[0] + ((b[0] - a[0]) * i) / n;
        const v = a[1] + ((b[1] - a[1]) * i) / n;
        const lo = P(u, v, BASE);
        const hi = P(u, v, BASE + 1.9);
        ctx.moveTo(lo[0], lo[1]);
        ctx.lineTo(hi[0], hi[1]);
      }
      ctx.stroke();
      line([P(a[0], a[1], BASE + 2), P(b[0], b[1], BASE + 2)], winter ? c([246, 250, 255], 1) : w, winter ? 0.7 : 0.5);
    };
    const steps = () => {
      for (let i = 0; i < 3; i++) box(0.13, 0.31, T1 + i * 0.045, T1 + (i + 1) * 0.045, 0, BASE - 0.45 - i * 0.5, STONE, snowy(STONE, 0.6));
    };
    if (!front) steps();
    box(U0, U1, T0, T1, 0, BASE, [128, 92, 62], snowy(DECK, 0.35));
    for (let v = T0 + 0.035; v < T1; v += 0.035) line([P(U0, v, BASE), P(U1, v, BASE)], "rgba(70,44,26,0.45)", 0.18);
    if (night) {
      // the kitchen's light across the boards
      const g0 = P(-0.05, T0, BASE);
      const g1 = P(-0.05, T1 + 0.08, BASE);
      const g = ctx.createLinearGradient(g0[0], g0[1], g1[0], g1[1]);
      g.addColorStop(0, "rgba(255,208,120,0.85)");
      g.addColorStop(1, "rgba(255,196,100,0)");
      poly([P(-0.31, T0, BASE), P(0.12, T0, BASE), P(0.2, T1, BASE), P(U0, T1, BASE)], g);
    }
    const sideA = () => rail([U0, T0 + 0.02], [U0, T1]);
    const sideB = () => rail([U1, T0 + 0.02], [U1, T1]);
    const edge = () => {
      rail([U0, T1], [0.12, T1]);
      rail([0.32, T1], [U1, T1]);
    };
    // bench: it looks at the water, its back to the house
    const bench = () => {
      const wood: RGB = [128, 82, 50];
      const back = () => box(-0.27, -0.03, 0.155, 0.17, BASE + 0.9, BASE + 2.3, wood);
      const seat = () => box(-0.27, -0.03, 0.17, 0.235, BASE + 0.6, BASE + 1, wood, snowy(wood, 0.3));
      const cushion = () => {
        box(-0.24, -0.16, 0.175, 0.225, BASE + 1, BASE + 1.3, [214, 96, 78]);
        box(-0.14, -0.06, 0.175, 0.225, BASE + 1, BASE + 1.3, [90, 150, 160]);
      };
      if (front) { back(); seat(); cushion(); } else { seat(); cushion(); back(); }
    };
    const aFirst = depth(U0, 0) < depth(U1, 0);
    if (!front) edge();
    (aFirst ? sideA : sideB)();
    bench();
    (aFirst ? sideB : sideA)();
    if (front) {
      edge();
      steps();
    }
  };
  const terraceBehind = depth(0, 1) < 0;
  /** The fir of the garden, beside the house where it never hides the window. */
  const fir = () => {
    const f = P(-0.43, 0.2, 0);
    drawFir(ctx, f[0], f[1], 9, { lit: true, night, seed: Math.abs(Math.round(px)) });
  };
  const firFirst = terraceBehind || depth(-0.43, 0.2) < depth(0, 0.2);
  if (winter && firFirst) fir();
  if (terraceBehind) terrace();

  // ---- roof: a point on a slope, `s` = -1 the garden slope, 1 the water slope
  const OV = 0.045;
  const eaveZ = TOP - (RISE * OV) / HALF;
  const slopeZ = (v: number) => TOP + RISE * (1 - Math.abs(v - VM) / HALF);
  const slope = (s: 1 | -1) => {
    const ve = VM + s * (HALF + OV);
    const k = lit(0, s) || 0.6;
    const a = U0 - 0.035;
    const b = U1 + 0.035;
    poly([P(a, ve, eaveZ), P(b, ve, eaveZ), P(b, VM, TOP + RISE), P(a, VM, TOP + RISE)], c(snowy(ROOF, 0.93), k * 1.04));
    // courses of shingles, softer under snow
    for (let i = 1; i < 8; i++) {
      const v = ve + ((VM - ve) * i) / 8;
      const z = slopeZ(v);
      line([P(a, v, z), P(b, v, z)], winter ? "rgba(120,140,170,0.22)" : "rgba(10,12,18,0.4)", 0.2);
      if (!winter) for (let j = 0; j < 14; j++) {
        const u = a + ((b - a) * (j + (i % 2) / 2)) / 14;
        const v2 = ve + ((VM - ve) * (i + 1)) / 8;
        line([P(u, v, z), P(u, v2, slopeZ(v2))], "rgba(10,12,18,0.22)", 0.16);
      }
    }
    line([P(a, ve, eaveZ - 0.15), P(b, ve, eaveZ - 0.15)], c(winter ? [250, 252, 255] : WHITE, k), 0.65);
    if (winter && lit(0, s)) for (let j = 1; j < 16; j++) {
      const p = P(a + ((b - a) * j) / 16, ve, eaveZ - 0.3);
      ctx.fillStyle = "rgba(226,240,255,0.9)";
      ctx.fillRect(p[0] - 0.1, p[1], 0.2, 0.5 + ((j * 7) % 5) * 0.2);
    }
  };
  const near: 1 | -1 = lit(0, 1) ? 1 : -1;
  slope(near === 1 ? -1 : 1);

  // ---- walls
  const kKitchen = lit(0, 1);
  const kBack = lit(0, -1);
  if (kKitchen) wall([U0, V1], [U1, V1], W_LONG, () => {
    cladding(W_LONG, kKitchen, false);
    kitchen(0.85, BASE + 2.9, 7.7, TOP - BASE - 3.7, kKitchen);
    // the door to the terrace
    rect(10, BASE, 1.9, 6.3, c(WHITE, kKitchen));
    rect(10.25, BASE, 1.4, 6, c(DOOR, kKitchen));
    rect(10.5, BASE + 3, 0.9, 2.5, glass(kKitchen));
    rect(11.35, BASE + 2.5, 0.2, 0.3, "rgb(230,190,90)");
    if (winter) {
      ctx.strokeStyle = "rgb(46,120,66)";
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.arc(10.95, BASE + 2.1, 0.5, 0, Math.PI * 2);
      ctx.stroke();
      rect(10.8, BASE + 1.45, 0.3, 0.3, "rgb(214,40,48)");
    }
    wallLantern(9.3, BASE + 4.2);
  });
  if (kBack) wall([U1, V0], [U0, V0], W_LONG, () => {
    cladding(W_LONG, kBack, false);
    window_(1.6, BASE + 2.4, 2.1, 3, 2, 2, kBack);
    window_(8.8, BASE + 2.4, 2.1, 3, 2, 2, kBack);
    rect(5.2, BASE, 2.1, 6, c(WHITE, kBack));
    rect(5.5, BASE, 1.5, 5.7, c(DOOR, kBack));
    rect(5.75, BASE + 3.6, 1, 1.4, glass(kBack));
  });
  for (const s of [1, -1]) {
    const k = lit(s, 0);
    if (!k) continue;
    const u = s > 0 ? U1 : U0;
    const a: Pt = s > 0 ? [u, V1] : [u, V0];
    const b: Pt = s > 0 ? [u, V0] : [u, V1];
    wall(a, b, W_SIDE, () => {
      cladding(W_SIDE, k, true);
      window_(2.4, BASE + 2.4, 2.4, 3, 2, 2, k);
      // the attic: a window under the ridge
      window_(2.7, TOP + 0.9, 1.8, 2.5, 2, 2, k);
    });
    // white boards along the gable
    line([P(u + s * 0.03, V1 + OV, eaveZ), P(u + s * 0.03, VM, TOP + RISE), P(u + s * 0.03, V0 - OV, eaveZ)], c(WHITE, k), 0.75);
  }
  slope(near);
  for (const s of [1, -1]) if (lit(s, 0)) {
    const u = (s > 0 ? U1 : U0) + s * 0.035;
    line([P(u, VM + near * (HALF + OV), eaveZ), P(u, VM, TOP + RISE)], c(winter ? [250, 252, 255] : WHITE, 0.95), 0.6);
  }

  // ---- attic dormer over the water slope
  if (near === 1) {
    const vf = V1 - 0.045;
    const zf = slopeZ(vf);
    const h = 3.1;
    const peak = zf + h + 1.9;
    const vAt = (z: number) => VM + HALF * (1 - (z - TOP) / RISE);
    const d = 0.085;
    const k = lit(0, 1);
    const side = lit(1, 0) ? 1 : -1;
    const uc = -0.03;
    const cheek = lit(side, 0);
    const us = uc + side * d;
    poly([P(us, vf, zf), P(us, vf, zf + h), P(us, Math.max(VM, vAt(zf + h)), zf + h)], c(CEDAR, cheek));
    wall([uc - d, vf], [uc + d, vf], 3.1, () => {
      ctx.fillStyle = c(CEDAR, k);
      ctx.beginPath();
      ctx.moveTo(0, zf);
      ctx.lineTo(3.1, zf);
      ctx.lineTo(3.1, zf + h);
      ctx.lineTo(1.55, peak);
      ctx.lineTo(0, zf + h);
      ctx.fill();
      window_(0.75, zf + 0.75, 1.6, 2.2, 2, 2, k);
    });
    const vb = VM + 0.004;
    for (const s of [-side, side]) {
      const e = uc + s * (d + 0.018);
      poly([P(uc, vf + 0.02, peak), P(e, vf + 0.02, zf + h - 0.3), P(e, Math.max(vb, vAt(zf + h - 0.3)), zf + h - 0.3), P(uc, Math.max(vb, vAt(peak)), Math.min(peak, TOP + RISE))], c(snowy(ROOF, 0.93), s === side ? cheek * 1.05 : k));
      line([P(uc, vf + 0.02, peak), P(e, vf + 0.02, zf + h - 0.3)], c(WHITE, k), 0.5);
    }
  }

  // ---- stone chimney with smoke
  {
    const u = 0.21;
    const z1 = TOP + RISE + 3;
    box(u - 0.04, u + 0.04, VM - 0.045, VM + 0.03, TOP + RISE - 1.6, z1, STONE);
    box(u - 0.052, u + 0.052, VM - 0.057, VM + 0.042, z1, z1 + 0.6, [118, 116, 112], snowy([118, 116, 112], 0.8));
    const s = P(u, VM, z1 + 1);
    for (const [dx, dy, r, a] of [[0.2, -1, 1, 0.6], [1.1, -3, 1.5, 0.48], [2.6, -5.6, 2, 0.34], [4.6, -8.4, 2.5, 0.2]]) glow(s[0] + dx, s[1] + dy, r * 1.35, night ? "168,172,190" : "240,242,246", a);
  }
  if (winter) {
    // a string of small lights under the eaves, over the window and not across it
    const ve = VM + near * (HALF + OV);
    for (let j = 0; j <= 15; j++) {
      const p = P(U0 - 0.03 + ((U1 - U0 + 0.06) * j) / 15, ve, eaveZ - 0.55 - Math.abs(Math.sin((j * Math.PI) / 3)) * 0.45);
      const col = BULBS[j % BULBS.length];
      ctx.fillStyle = col;
      if (night) {
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.arc(p[0], p[1], 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(p[0], p[1], 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  greens.filter(([u, v]) => depth(u, v) >= middle).forEach((g) => shrub(...g));
  if (!terraceBehind) terrace();
  if (winter && !firFirst) fir();
  if (night && kKitchen) {
    const g = P(-0.12, V1 + 0.02, BASE + 4);
    glow(g[0], g[1], 9, "255,204,112", 0.28);
  }
}
