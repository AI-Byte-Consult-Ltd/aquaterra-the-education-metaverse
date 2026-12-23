/**
 * Chapter 1 on the map: the boat with the extra lantern at the end of a Lantern Pier, the Guest on the bench, Neda who
 * counts the lanterns, the ginger cat and the chicory flower; and the beam of the First Light Tower.
 * Everything is drawn in the units of the pier (src/game/lanterns/pier.ts): (px, py) is the centre of its last deck tile.
 */
import { shade, type RGB } from "../world/palette";

type Pt = [number, number];

export interface PierView {
  px: number; py: number; tw: number; th: number;
  /** Quarter turns of the pier on the screen: the way it runs plus the rotation of the map. */
  turn: number;
  day: number;
  time: number;
}

/** Two long, one short, a pause, one long: the sign for "good night", then dark until the next round. */
const SIGN: [on: boolean, ms: number][] = [[true, 1100], [false, 450], [true, 1100], [false, 450], [true, 420], [false, 1300], [true, 1100], [false, 2600]];
const SIGN_MS = SIGN.reduce((n, [, ms]) => n + ms, 0);

/** Brightness 0..1 of a lantern that gives the sign, `t` ms after it began. Soft edges, never a flash. */
export function signLight(t: number): number {
  let at = ((t % SIGN_MS) + SIGN_MS) % SIGN_MS;
  for (const [on, ms] of SIGN) {
    if (at < ms) {
      const edge = Math.min(1, at / 160, (ms - at) / 160);
      return on ? 0.12 + 0.88 * edge : 0.12;
    }
    at -= ms;
  }
  return 0.12;
}

const Z = 4.6;

const kit = (ctx: CanvasRenderingContext2D, v: PierView) => {
  const rot = (a: number, b: number): Pt => {
    for (let k = 0; k < ((v.turn % 4) + 4) % 4; k++) [a, b] = [-b, a];
    return [a, b];
  };
  const P = (a: number, b: number, z: number): Pt => {
    const [x, y] = rot(a, b);
    return [v.px + ((x - y) * v.tw) / 2, v.py + ((x + y) * v.th) / 2 - z];
  };
  const c = (rgb: RGB, k = 1) => shade(rgb, v.day, k);
  /** People stand in the light of the lanterns: at night they stay readable and a little warm. */
  const lit = (rgb: RGB, k = 1) => (v.day < 0.5 ? shade([rgb[0], rgb[1] * 0.93, rgb[2] * 0.8], 1, k * 0.84) : shade(rgb, v.day, k));
  const poly = (pts: Pt[], fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
  };
  const ell = (x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, tilt = 0) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
    ctx.fill();
  };
  const path = (d: string, fill: string, stroke?: string, w = 0.2) => {
    const p = new Path2D(d);
    ctx.fillStyle = fill;
    ctx.fill(p);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = w;
      ctx.stroke(p);
    }
  };
  const glow = (x: number, y: number, r: number, a: number, flat = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, flat);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(255,214,120,${a})`);
    g.addColorStop(0.4, `rgba(255,190,86,${a * 0.42})`);
    g.addColorStop(1, "rgba(255,176,70,0)");
    ell(0, 0, r, r, g);
    ctx.restore();
  };
  const depth = (a: number, b: number) => rot(a, b)[0] + rot(a, b)[1];
  return { rot, P, c, lit, poly, ell, path, glow, depth };
};

// the Guest as on the cover of the novel: dark wavy hair, a cream coat with a gold edge, a bordeaux scarf, navy trousers, high boots
const BORDEAUX: RGB = [142, 26, 44];
const COAT: RGB = [232, 212, 172];
const GOLD: RGB = [206, 158, 78];
const NAVY: RGB = [44, 56, 104];
const BOOT: RGB = [122, 48, 38];
const HAIR: RGB = [52, 36, 32];
const SKIN: RGB = [214, 168, 128];

/** The side of the pier on which the boat lies: the one nearer to the viewer, so that the deck never hides it. */
const boatSide = (depth: (a: number, b: number) => number) => (depth(1, 0) > 0 ? 1 : -1);

/** Where the boat is on the screen, for a tap. */
export function boatAt(v: PierView): Pt {
  const { P, depth } = kit({} as CanvasRenderingContext2D, v);
  return P(boatSide(depth) * 0.86, 0.1, 4);
}

/** A resident's light from the end of the pier: before the fifth day one long soft light, then the whole sign. 0 when it is over. */
export function myLight(t: number, sign: boolean): number {
  if (sign) return t < SIGN_MS ? signLight(t) - 0.12 : 0;
  return t < 2400 ? Math.sin((Math.PI * t) / 2400) : 0;
}

/** That light on the screen: a warm glow at the bench and its path on the water. */
export function drawMyLight(ctx: CanvasRenderingContext2D, v: PierView, k: number) {
  if (k <= 0) return;
  const { P, glow, ell } = kit(ctx, v);
  const [x, y] = P(0.36, 0.42, Z + 9);
  for (let i = 1; i <= 5; i++) {
    const [a, b] = P(0.36, 0.42 + i * 0.55, 0);
    glow(a, b, 9 + i * 2, (0.5 - i * 0.07) * k, 0.4);
  }
  glow(x, y, 26, k);
  ell(x, y, 1.1, 1.4, `rgba(255,251,228,${k})`);
}

/** The second boat, far out: a small light that moves, three people and a very large chest. */
export function drawSecondBoat(ctx: CanvasRenderingContext2D, v: PierView) {
  const { P, lit: c, path, ell, glow } = kit(ctx, v);
  // out at sea beyond the bench, on the screen side the pier points to, so that a talk keeps it in the picture
  const out = P(0, 1, 0);
  const x = v.px + Math.sign(out[0] - v.px) * (21 + Math.sin(v.time / 9000) * 3);
  const y = v.py + Math.sign(out[1] - v.py) * 17;
  ctx.save();
  ctx.translate(x, y + Math.sin(v.time / 1000) * 0.4);
  glow(5.6, -8, 20, v.day < 0.5 ? 0.9 : 0.55);
  glow(2, 1, 16, 0.32, 0.35);
  ell(0, 0.6, 9, 2, "rgba(6,22,40,0.28)");
  // the chest, then the three of them, then the side of the boat in front
  path("M-6.6 -1.5 v-3.6 q0 -1.7 1.8 -1.7 h3.4 q1.8 0 1.8 1.7 v3.6Z", c([150, 96, 48]));
  path("M-6.6 -4.4 h7 v0.6 h-7Z M-3.6 -4.9 h1 v1.7 h-1Z", c([226, 186, 96]));
  const man = (dx: number, coat: RGB, hat: RGB) => {
    path(`M${dx - 1.2} -1 C${dx - 1.4} -4.6 ${dx + 1.4} -4.6 ${dx + 1.2} -1Z`, c(coat));
    ell(dx, -5, 0.95, 1.05, c(SKIN));
    path(`M${dx - 1.05} -5.3 q1.05 -2.6 2.1 0Z`, c(hat));
  };
  man(1.6, [120, 60, 48], [186, 48, 54]);
  man(4, [60, 82, 126], [236, 226, 200]);
  // whoever sits behind the chest shows only a hat
  path("M-4.6 -6.8 q1.2 -2.2 2.4 0Z", c([84, 112, 72]));
  path("M-9.4 -3 C-8 0.8 -5.6 1.5 0 1.5 C5.6 1.5 7.4 0.8 8.4 -2.6 C5 -1.3 -6 -1.3 -9.4 -3Z", c([128, 74, 50]));
  path("M-9.4 -3 C-6 -1.3 5 -1.3 8.4 -2.6 L8.3 -2 C5 -0.7 -6 -0.7 -9.1 -2.4Z", c([232, 198, 128]));
  ctx.strokeStyle = c([84, 56, 40]);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(6.4, -1.8);
  ctx.lineTo(6.4, -9.6);
  ctx.lineTo(5.6, -9.6);
  ctx.stroke();
  ell(5.6, -8, 0.8, 1.2, "rgb(255,236,170)");
  ctx.restore();
}

export interface BoatLook {
  /** The Guest still sleeps in it. */
  asleep: boolean;
  /** The lantern gives the sign. */
  signing: boolean;
  flower: boolean;
}

/** The strange boat, with one lantern on a pole at its stern. */
export function drawBoat(ctx: CanvasRenderingContext2D, v: PierView, look: BoatLook) {
  const { P, c, lit: warm, poly, ell, glow, depth } = kit(ctx, v);
  const night = v.day < 0.5;
  const side = boatSide(depth);
  const bob = Math.sin(v.time / 1100) * 0.5;
  const U = side * 0.86;
  const at = (a: number, b: number, z: number): Pt => P(U + a, 0.1 + b, z + bob);
  // the outline of the hull: bow at -v, a blunt stern at +v
  const ring = (w: number, l: number, z: (t: number) => number): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const b = -l + 2 * l * t;
      out.push(at(w * Math.pow(Math.sin(Math.PI * Math.min(0.86, t * 0.86 + 0.0)), 0.62), b, z(t)));
    }
    for (let i = 24; i >= 0; i--) {
      const t = i / 24;
      out.push(at(-w * Math.pow(Math.sin(Math.PI * Math.min(0.86, t * 0.86)), 0.62), -l + 2 * l * t, z(t)));
    }
    return out;
  };
  const sheer = (t: number) => 2.7 + 2.1 * Math.pow(1 - t, 3) + 0.9 * Math.pow(t, 4);
  const [sx, sy] = P(U, 0.1, 0);
  ell(sx, sy + 0.6, 11, 4.6, "rgba(6,22,40,0.24)");
  const rim = ring(0.2, 0.52, sheer);
  const keel = ring(0.13, 0.42, () => -0.2);
  // planks between the waterline and the rim, drawn as a stack so that any view closes
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    poly(rim.map((p, j): Pt => [keel[j][0] + (p[0] - keel[j][0]) * k, keel[j][1] + (p[1] - keel[j][1]) * k]), c(i === 9 ? [226, 190, 120] : i % 3 === 2 ? [42, 78, 92] : [52, 96, 112], 0.72 + 0.28 * k));
  }
  poly(ring(0.17, 0.48, (t) => sheer(t) - 0.25), c([92, 62, 42], 0.62));
  poly(ring(0.13, 0.42, () => 1.2), c([124, 86, 58], 0.8));
  for (const b of [-0.2, 0.2]) if (!look.asleep || b > 0) poly([at(-0.16, b - 0.035, 2.4), at(0.16, b - 0.035, 2.4), at(0.16, b + 0.035, 2.4), at(-0.16, b + 0.035, 2.4)], c([168, 122, 80]));
  // the rope to the pier
  const [r0, r1] = [at(-side * 0.1, -0.36, 3.6), P(side * 0.19, -0.16, Z)];
  ctx.strokeStyle = c([214, 190, 144]);
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.moveTo(...r0);
  ctx.quadraticCurveTo((r0[0] + r1[0]) / 2, (r0[1] + r1[1]) / 2 + 2.4, ...r1);
  ctx.stroke();

  if (look.asleep) {
    // on his back: high boots over the bow, the coat as a blanket, the dark head near the stern
    const breath = Math.sin(v.time / 900) * 0.35;
    const [hx, hy] = at(0, 0.24, 3.4);
    const [mx, my] = at(0, 0, 3.4);
    const [fx, fy] = at(0, -0.3, 4.4);
    ctx.lineCap = "round";
    ctx.strokeStyle = warm(COAT);
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(hx + (mx - hx) * 0.35, hy + (my - hy) * 0.35 - 0.4);
    ctx.quadraticCurveTo(mx, my - 1.2 - breath, fx + (mx - fx) * 0.3, fy + (my - fy) * 0.3);
    ctx.stroke();
    ctx.strokeStyle = warm(COAT, 1.22);
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(hx + (mx - hx) * 0.4, hy + (my - hy) * 0.4 - 2);
    ctx.quadraticCurveTo(mx, my - 3 - breath, fx + (mx - fx) * 0.3, fy + (my - fy) * 0.3 - 1.6);
    ctx.stroke();
    ctx.lineCap = "butt";
    for (const a of [-0.045, 0.045]) {
      const [x, y] = at(a, -0.33, 4.6);
      ell(x, y + 0.2, 0.95, 1.1, warm(BOOT, 0.8));
      ell(x + (fx - mx) * 0.06, y - 1, 0.8, 1.15, warm(BOOT), 0.3);
      ell(x + (fx - mx) * 0.1, y - 1.6, 0.3, 0.45, warm(BOOT, 1.6));
    }
    ell(hx, hy - 1.3, 2.05, 1.9, warm(HAIR));
    ell(hx - (hx - mx) * 0.06, hy - 0.8, 1.45, 1.5, warm(SKIN));
    ell(hx + (hx - mx) * 0.1, hy - 2.2, 1.7, 0.95, warm(HAIR, 1.2));
    ell(hx - (hx - mx) * 0.16, hy + 1, 1.7, 0.7, warm(BORDEAUX));
    // he snores
    for (let i = 0; i < 3; i++) {
      const t = (v.time / 2600 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(Math.PI * t) * 0.9;
      ctx.font = `700 ${2 + t * 2.2}px Georgia, serif`;
      ctx.fillStyle = night ? "#e8f2ff" : "#31506a";
      ctx.fillText("z", hx + 2 + t * 5, hy - 4 - t * 10);
    }
    ctx.globalAlpha = 1;
  }
  if (look.flower) drawChicory(ctx, ...at(0.02, 0.02, 1.4), 1);

  // the pole at the stern and the lantern that nobody counted
  const foot = at(0, 0.46, 3.2);
  const x = foot[0];
  const top = foot[1] - 12;
  const lit = look.signing ? signLight(v.time) : 0.92 + 0.08 * Math.sin(v.time / 700);
  ctx.strokeStyle = c([84, 56, 40]);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x, foot[1]);
  ctx.lineTo(x, top);
  ctx.lineTo(x + 2.4, top);
  ctx.stroke();
  const lx = x + 2.4;
  glow(lx, top + 3, night ? 17 : 10, (night ? 0.95 : 0.65) * lit);
  if (night) glow(sx, sy + 3, 24, 0.34 * lit, 0.4);
  ctx.fillStyle = "rgb(150,104,48)";
  ctx.fillRect(lx - 1.3, top + 0.8, 2.6, 0.7);
  ctx.fillRect(lx - 1.3, top + 4.3, 2.6, 0.7);
  poly([[lx - 0.8, top + 0.8], [lx, top - 0.3], [lx + 0.8, top + 0.8]], "rgb(150,104,48)");
  ctx.fillStyle = `rgb(${Math.round(110 + 145 * lit)},${Math.round(84 + 142 * lit)},${Math.round(56 + 82 * lit)})`;
  ctx.fillRect(lx - 1, top + 1.5, 2, 2.8);
  if (lit > 0.4) ell(lx, top + 3, 0.5, 1, "rgb(255,251,228)");
}

/** The chicory flower: a small blue star of petals. */
function drawChicory(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k * 0.8);
  ctx.strokeStyle = "rgb(92,136,74)";
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-2, 0.6, -3.6, 0.2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = i % 2 ? "rgb(108,142,246)" : "rgb(138,168,255)";
    ctx.beginPath();
    ctx.ellipse(0, -1.25, 0.36, 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgb(52,70,170)";
  ctx.beginPath();
  ctx.arc(0, 0, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The Guest on the bench, and the cat between him and the resident from the third day on. */
export function drawGuest(ctx: CanvasRenderingContext2D, v: PierView, o: { cat: boolean }) {
  const { P, lit: c, ell, path, depth } = kit(ctx, v);
  // the back of the bench is towards the sea: when that is towards the viewer, he is seen from behind
  const behind = depth(0, 1) > 0;
  const seat = P(-0.17, 0.29, Z + 2.1);
  const breath = Math.sin(v.time / 1300) * 0.12;
  ctx.save();
  ctx.translate(...seat);
  if (P(1, 0, 0)[0] < P(-1, 0, 0)[0]) ctx.scale(-1, 1);
  if (behind) {
    // only what rises over the back of the bench
    path("M-2.5 -1.6 C-2.8 -4.6 -1.6 -6 0 -6 C1.6 -6 2.8 -4.6 2.5 -1.6 Z", c(COAT));
    path("M-1.7 -5.6 C-0.8 -4.7 0.8 -4.7 1.7 -5.6 L1.3 -6.5 L-1.3 -6.5Z", c(BORDEAUX));
  } else {
    // coat tails, wide navy trousers, high laced boots
    path("M-2.7 -1.2 C-3.3 0.4 -3.1 1.6 -2.8 2.4 L2.8 2.4 C3.1 1.6 3.3 0.4 2.7 -1.2 Z", c(COAT, 0.86));
    for (const x of [-1.05, 1.05]) {
      path(`M${x - 0.75} 0.9 h1.5 v1.9 q0.5 0.2 0.5 0.6 h-2 Z`, c(BOOT));
      path(`M${x - 0.75} 0.9 h1.5 v0.35 h-1.5Z`, c(BOOT, 1.35));
    }
    path("M-2.1 -1 C-2.6 0.2 -2.2 1.3 -1.7 1.5 L-0.4 1.4 L0 0.2 L0.4 1.4 L1.7 1.5 C2.2 1.3 2.6 0.2 2.1 -1 Z", c(NAVY));
    // white shirt, belt, the open coat with its gold edge
    path("M-1.4 -5.9 h2.8 v4.7 h-2.8Z", c([250, 246, 236]));
    path("M-1.5 -2 h3 v0.95 h-3Z", c([124, 72, 42]));
    ell(0, -1.5, 0.3, 0.3, c(GOLD));
    path("M-0.9 -5.9 C-2 -5.8 -2.7 -3.6 -2.5 -0.4 L-1.2 -0.5 C-1.4 -2.6 -1.2 -4 -0.6 -5.2Z", c(COAT), c(GOLD), 0.28);
    path("M0.9 -5.9 C2 -5.8 2.7 -3.6 2.5 -0.4 L1.2 -0.5 C1.4 -2.6 1.2 -4 0.6 -5.2Z", c(COAT), c(GOLD), 0.28);
    // the strap of the bag, the arms, the two stones in his hands
    path("M-1.5 -5.2 L1.6 -1.6 L1.3 -1.3 L-1.8 -4.8Z", c([112, 62, 36]));
    path("M-2.1 -4.6 C-3.2 -2.8 -2.7 -1 -0.8 -0.5 L-0.4 -1.3 C-1.5 -1.8 -1.7 -2.8 -1.3 -4Z", c(COAT, 0.92));
    path("M2.1 -4.6 C3.2 -2.8 2.7 -1 0.8 -0.5 L0.4 -1.3 C1.5 -1.8 1.7 -2.8 1.3 -4Z", c(COAT, 0.92));
    ell(-0.6, -0.75, 0.55, 0.42, c(SKIN));
    ell(0.6, -0.75, 0.55, 0.42, c(SKIN));
    path("M-1 -0.95 L-0.55 -1.65 L-0.1 -0.95Z", "rgb(30,30,38)");
    path("M0.1 -0.95 L0.55 -1.65 L1 -0.95Z", c([250, 250, 246]));
    // the scarf: round the neck, one end over the shoulder
    path("M-1.7 -5.5 C-0.9 -4.6 0.9 -4.6 1.7 -5.5 L1.3 -6.4 L-1.3 -6.4Z", c(BORDEAUX));
    path("M0.8 -5.4 L1.95 -5.5 L2.05 -2.7 L1.05 -2.6Z", c(BORDEAUX, 0.88));
    path("M1.03 -3.3 L2.03 -3.4 L2.04 -3.05 L1.04 -2.95Z", c(GOLD));
  }
  ctx.translate(0, breath);
  if (behind) {
    ell(0, -8.2, 1.9, 2, c(HAIR));
    for (const [x, y] of [[-1.5, -8.9], [1.5, -8.9], [-0.6, -10], [0.7, -10]] as Pt[]) ell(x, y, 0.8, 0.75, c(HAIR, 1.2));
  } else {
    ell(0, -8.9, 2, 1.9, c(HAIR));
    ell(0, -7.95, 1.5, 1.85, c(SKIN));
    // wavy hair over the forehead and the ears
    path("M-1.75 -7.7 C-2.4 -9.6 -1.4 -11 0.1 -11 C1.7 -11 2.4 -9.6 1.75 -7.8 C1.6 -8.6 1.4 -9 1 -9.3 C0.2 -8.9 -0.5 -9.3 -0.8 -9.6 C-1.2 -9.1 -1.6 -8.7 -1.75 -7.7Z", c(HAIR));
    for (const [x, y] of [[-1.75, -9.3], [-1.1, -10.5], [0.2, -10.9], [1.4, -10.3], [1.85, -9.2]] as Pt[]) ell(x, y, 0.62, 0.55, c(HAIR, 1.25));
    for (const x of [-0.6, 0.6]) {
      ell(x, -7.95, 0.18, 0.23, "rgb(42,32,30)");
      path(`M${x - 0.42} -8.5 h0.84 v0.2 h-0.84Z`, c(HAIR));
    }
    ell(0, -7.4, 0.22, 0.3, c(SKIN, 0.86));
    path("M-0.42 -6.75 h0.84 v0.17 h-0.84Z", c([164, 84, 72]));
  }
  ctx.restore();
  if (o.cat) {
    const [x, y] = P(0.02, 0.29, Z + 2.1);
    const up = behind ? -2.6 : 0;
    if (behind) return;
    const g = c([226, 132, 58]);
    ell(x, y - 0.6 + up, 1.75, 0.95 + breath * 0.4, g);
    ell(x + 1.25, y - 0.9 + up, 0.85, 0.72, g);
    for (const d of [0.85, 1.6]) {
      ctx.save();
      ctx.translate(x + d, y - 1.5 + up);
      path("M-0.32 0.35 L0 -0.4 L0.32 0.35Z", g);
      ctx.restore();
    }
    ctx.strokeStyle = c([182, 92, 34]);
    ctx.lineWidth = 0.28;
    ctx.beginPath();
    for (const d of [-0.8, -0.2, 0.4]) {
      ctx.moveTo(x + d, y - 1.45 + up);
      ctx.lineTo(x + d - 0.1, y - 0.8 + up);
    }
    ctx.stroke();
    ctx.strokeStyle = g;
    ctx.lineWidth = 0.55;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 1.6, y - 0.4 + up);
    ctx.quadraticCurveTo(x - 1, y + 0.6 + up, x + 0.6, y + 0.1 + up);
    ctx.stroke();
    ctx.lineCap = "butt";
  }
}

/** Neda with her counting book, standing on the deck two steps before the bench. */
export function drawNeda(ctx: CanvasRenderingContext2D, v: PierView) {
  const { P, lit: c, ell, path } = kit(ctx, v);
  const foot = P(0.02, -0.3, Z);
  const breath = Math.sin(v.time / 1500 + 1) * 0.12;
  const navy: RGB = [44, 62, 104];
  const hair: RGB = [62, 40, 34];
  ctx.save();
  ctx.translate(...foot);
  ell(0, 0, 2.6, 1, "rgba(0,0,0,0.25)");
  for (const x of [-0.8, 0.8]) path(`M${x - 0.6} -2 h1.2 v1.8 q0 0.3 -0.3 0.3 h-0.9Z`, c([74, 48, 36]));
  path("M-1.7 -7.8 C-2.3 -5 -2.5 -3 -2.5 -1.4 L2.5 -1.4 C2.5 -3 2.3 -5 1.7 -7.8Z", c(navy));
  path("M-0.1 -7.6 h0.2 V-1.4 h-0.2Z", c(navy, 0.7));
  for (const y of [-6.4, -5, -3.6]) ell(0.55, y, 0.17, 0.17, c([240, 204, 120]));
  ctx.translate(0, breath);
  path("M-1.9 -8 C-3 -6.4 -2.6 -5 -1 -4.7 L-0.8 -5.5 C-1.6 -5.9 -1.7 -6.6 -1.2 -7.6Z", c(navy, 0.86));
  path("M1.9 -8 C3 -6.4 2.6 -5 1 -4.7 L0.8 -5.5 C1.6 -5.9 1.7 -6.6 1.2 -7.6Z", c(navy, 0.86));
  // the open counting book
  path("M-1.5 -5.9 L0 -5.4 L1.5 -5.9 L1.5 -4.4 L0 -3.9 L-1.5 -4.4Z", c([250, 244, 226]), c([122, 72, 44]), 0.25);
  path("M-0.08 -5.4 h0.16 V-3.95 h-0.16Z", c([190, 176, 150]));
  path("M-1.8 -8.5 C-1.2 -7.4 1.2 -7.4 1.8 -8.5 L1.5 -9.2 L-1.5 -9.2Z", c([232, 168, 62]));
  ell(0, -10.6, 1.95, 2.05, c(hair));
  ell(0, -10.2, 1.45, 1.65, c([232, 188, 154]));
  path("M-1.6 -10.4 C-1.5 -12.4 1.5 -12.4 1.6 -10.4 C0.8 -11.5 -0.4 -11.6 -1.6 -10.4Z", c(hair));
  for (const x of [-0.55, 0.55]) ell(x, -10.15, 0.17, 0.22, "rgb(40,30,34)");
  path("M-0.4 -9.2 q0.4 0.25 0.8 0 q-0.4 0.45 -0.8 0Z", c([168, 82, 72]));
  // the braid over the shoulder
  for (let i = 0; i < 5; i++) ell(1.75 + 0.1 * Math.sin(i), -9.3 + i * 0.75, 0.52, 0.5, c(hair, i % 2 ? 1.25 : 1));
  ell(1.75, -5.5, 0.35, 0.3, c([190, 52, 62]));
  ctx.restore();
}

/** The slow beam of the burning lighthouse: two soft cones that sweep the sea, one round in 24 seconds. */
export function drawBeam(ctx: CanvasRenderingContext2D, x: number, y: number, reach: number, time: number, strength: number) {
  const a = ((time % 24000) / 24000) * Math.PI * 2;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const turn of [0, Math.PI]) {
    const w = 0.085;
    const end = (d: number): Pt => [x + Math.cos(a + turn + d) * reach, y + Math.sin(a + turn + d) * reach * 0.5 + reach * 0.16];
    const mid = end(0);
    const g = ctx.createLinearGradient(x, y, mid[0], mid[1]);
    g.addColorStop(0, `rgba(255,240,196,${0.72 * strength})`);
    g.addColorStop(0.35, `rgba(255,226,160,${0.3 * strength})`);
    g.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = g;
    for (const k of [1, 0.6, 0.3]) {
      ctx.globalAlpha = 0.5;
      const [p, q] = [end(-w * k), end(w * k)];
      ctx.beginPath();
      ctx.moveTo(x, y - 3);
      ctx.lineTo(...p);
      ctx.lineTo(...q);
      ctx.lineTo(x, y + 3);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(x, y, 0, x, y, 120);
  g.addColorStop(0, `rgba(255,248,220,${strength})`);
  g.addColorStop(0.2, `rgba(255,220,140,${0.55 * strength})`);
  g.addColorStop(1, "rgba(255,200,110,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 120, y - 120, 240, 240);
  ctx.restore();
}
