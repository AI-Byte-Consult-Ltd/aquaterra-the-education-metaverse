/**
 * The one building of Signal Isle: a slender tower of glass that turns as it rises, its corners rounded, with three
 * open garden floors gone wild, and a needle with a beacon on top. Our own drawing. Nobody lives there, so no window is
 * lit. Painted once for each light of the day, close up, and then only copied.
 */
import { shade, type RGB } from "./palette";

/** Height of the glass, and of the needle over it, map pixels. */
const GLASS = 430, NEEDLE = 74;
/** Foot to the beacon. */
export const SIGNAL_TOWER = GLASS + NEEDLE;
/** Half the width of the picture. */
const HALF = 78;
const SIDES = 48, STEP = 2.5, TURN = 1.35, FINE = 2.5;
/** The open garden floors: where they start and end along the height. */
const GARDENS: [number, number][] = [[0.27, 0.295], [0.53, 0.555], [0.78, 0.802]];

const radius = (t: number) => 41 * (1 - 0.56 * t ** 1.5) * (1 - 0.05 * Math.sin(t * Math.PI));
/** The plan at height t: a square with round corners, turned. */
const ring = (t: number, grow = 1): [number, number, number][] =>
  Array.from({ length: SIDES }, (_, i) => {
    const a = (i / SIDES) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 3.4;
    const r = (radius(t) * grow) / (Math.abs(c) ** p + Math.abs(s) ** p) ** (1 / p) / 1.12;
    const b = a + 0.35 + TURN * t;
    return [Math.cos(b) * r, Math.sin(b) * r, b];
  });
const garden = (t: number) => GARDENS.some(([a, b]) => t > a && t < b);

const made = new Map<number, HTMLCanvasElement>();

function paint(day: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = HALF * 2 * FINE;
  c.height = (SIGNAL_TOWER + 60) * FINE;
  const g = c.getContext("2d")!;
  g.setTransform(FINE, 0, 0, FINE, HALF * FINE, (SIGNAL_TOWER + 12) * FINE);
  const quad = (a: [number, number], b: [number, number], d: [number, number], e: [number, number], fill: string) => {
    g.fillStyle = fill;
    g.strokeStyle = fill;
    g.lineWidth = 0.35;
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.lineTo(...d);
    g.lineTo(...e);
    g.closePath();
    g.fill();
    g.stroke();
  };
  const at = (p: [number, number, number], z: number): [number, number] => [p[0], p[1] / 2 - z];
  const disc = (t: number, grow: number, z: number, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    ring(t, grow).forEach((p, i) => (i ? g.lineTo(...at(p, z)) : g.moveTo(...at(p, z))));
    g.closePath();
    g.fill();
  };
  // shadow on the ground, the stone terrace and its steps, grown over
  g.fillStyle = "rgba(10,20,30,0.28)";
  g.beginPath();
  g.ellipse(14, 6, 62, 26, 0.1, 0, Math.PI * 2);
  g.fill();
  for (const [grow, z, col] of [[1.5, 0, [150, 150, 146]], [1.5, 3, [196, 196, 188]], [1.26, 3, [150, 152, 150]], [1.26, 7, [206, 208, 202]]] as [number, number, RGB][]) disc(0, grow, z, shade(col, day));
  const sun = -2.3;
  const body = (z0: number, z1: number, foot: number) => {
    for (let z = z0; z < z1; z += STEP) {
      const t = z / GLASS, u = Math.min(1, (z + STEP) / GLASS);
      const open = garden(t);
      const a = ring(t, open ? 0.8 : 1), b = ring(u, open ? 0.8 : 1);
      if (!open && garden(t - STEP / GLASS)) disc(t, 1, z + foot, shade([70, 82, 94], day));
      if (open && !garden(t - STEP / GLASS)) disc(t, 1, z + foot, shade([96, 142, 84], day));
      const floor = Math.round(z / STEP) % 3 === 0;
      for (let i = 0; i < SIDES; i++) {
        const j = (i + 1) % SIDES, n = a[i][2] + Math.PI / SIDES;
        // only the sides turned to the viewer
        if (Math.sin(n) < -0.02) continue;
        const face = Math.cos(n - sun + Math.PI) * -1;
        const light = 0.56 + 0.44 * Math.max(0, -face * 0.5 + 0.5);
        // the glass mirrors the sky, darker at the foot, and a band of cloud
        const sky = 0.5 + 0.5 * Math.sin(n * 2.1 + t * 7.5);
        const rim = 1 - Math.sin(n);
        let col: RGB = [44 + 70 * t + 74 * sky * light, 96 + 62 * t + 74 * sky * light, 132 + 58 * t + 66 * sky * light];
        if (Math.cos(n - 2.42) > 0.975) col = [232, 246, 252];
        else if (rim > 0.72) col = [col[0] + 44, col[1] + 44, col[2] + 40];
        if (open) col = [46, 60, 66];
        else if (floor) col = [col[0] * 0.72, col[1] * 0.76, col[2] * 0.8];
        quad(at(a[i], z + foot), at(a[j], z + foot), at(b[j], z + STEP + foot), at(b[i], z + STEP + foot), shade(col, day, 0.5 + 0.62 * light));
      }
    }
  };
  body(0, GLASS, 6);
  // the ribs run up the glass with its turn
  for (let i = 0; i < SIDES; i += 2) {
    const edge = i % 12 === 6;
    g.strokeStyle = edge ? shade([236, 244, 248], day, 0.95) : shade([30, 62, 88], day, 0.9);
    g.globalAlpha = edge ? 0.85 : 0.34;
    g.lineWidth = edge ? 1.05 : 0.4;
    let on = false;
    g.beginPath();
    for (let z = 0; z <= GLASS; z += 4) {
      const p = ring(z / GLASS)[i];
      if (Math.sin(p[2]) < 0 || garden(z / GLASS)) { on = false; continue; }
      const q = at(p, z + 6);
      if (on) g.lineTo(...q);
      else g.moveTo(...q);
      on = true;
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  // the gardens run wild: green hangs over their edges
  for (const [a, b] of GARDENS) {
    for (const p of ring(a)) {
      if (Math.sin(p[2]) < 0) continue;
      const [x, y] = at(p, a * GLASS + 6), k = (Math.sin(p[2] * 37) + 1) / 2;
      g.fillStyle = shade(k > 0.5 ? [104, 158, 78] : [64, 120, 70], day);
      g.beginPath();
      g.ellipse(x * 0.95, y - 1.5, 2.6 + k * 1.6, 2 + k * 1.4, 0, 0, Math.PI * 2);
      g.fill();
      if (k > 0.35) g.fillRect(x - 0.5, y, 1, 3 + k * 11);
    }
    g.strokeStyle = shade([226, 236, 240], day);
    g.lineWidth = 1;
    g.beginPath();
    ring(b).filter((p) => Math.sin(p[2]) >= 0).sort((p, q) => p[0] - q[0]).forEach((p, i) => (i ? g.lineTo(...at(p, b * GLASS + 6)) : g.moveTo(...at(p, b * GLASS + 6))));
    g.stroke();
  }
  // the crown: a cut glass rim around the needle
  disc(1, 1, GLASS + 6, shade([58, 84, 104], day));
  disc(1, 0.72, GLASS + 6, shade([150, 176, 190], day));
  const top = ring(1), high = ring(1.03, 0.9);
  top.forEach((p, i) => {
    const j = (i + 1) % SIDES, h = (q: [number, number, number]) => 14 + 11 * Math.cos(q[2] - 2.4);
    if (Math.sin(p[2]) < 0) return;
    g.globalAlpha = 0.8;
    quad(at(p, GLASS + 6), at(top[j], GLASS + 6), at(high[j], GLASS + 6 + h(top[j])), at(high[i], GLASS + 6 + h(p)), shade(i % 4 ? [150, 200, 222] : [226, 240, 246], day, 0.7 + 0.35 * Math.cos(p[2] - 2.4) ** 2));
    g.globalAlpha = 1;
  });
  const foot = -GLASS - 6, tip = -SIGNAL_TOWER;
  quad([-3.6, foot], [0, foot + 1.6], [0, tip], [-0.5, tip], shade([240, 246, 250], day));
  quad([0, foot + 1.6], [3.6, foot], [0.5, tip], [0, tip], shade([128, 146, 162], day));
  for (const k of [0.45, 0.66, 0.82]) {
    g.fillStyle = shade([196, 62, 52], day);
    g.fillRect(-3.4 * (1 - k) - 0.7, foot + (tip - foot) * k, (3.4 * (1 - k) + 0.7) * 2, 2.4);
  }
  return c;
}

/** The tower with its foot at (px, py). */
export function drawSignalTower(ctx: CanvasRenderingContext2D, px: number, py: number, day: number) {
  const key = Math.round(day * 10);
  let c = made.get(key);
  if (!c) {
    if (made.size > 2) made.clear();
    made.set(key, (c = paint(key / 10)));
  }
  ctx.drawImage(c, px - HALF, py - SIGNAL_TOWER - 12, c.width / FINE, c.height / FINE);
}

/** The blinking light on the needle; seen from far away, so it never gets smaller than a few pixels of the screen. */
export function drawBeacon(ctx: CanvasRenderingContext2D, px: number, py: number, scale: number, time: number, night: boolean, still: boolean) {
  const wave = still ? 1 : Math.max(0, Math.sin(time / 480)) ** 2;
  const y = py - SIGNAL_TOWER;
  const r = Math.max(30, 20 / scale) * (0.5 + 0.5 * wave);
  const g = ctx.createRadialGradient(px, y, 0, px, y, r);
  g.addColorStop(0, `rgba(255,120,100,${0.95 * wave})`);
  g.addColorStop(0.2, `rgba(255,56,48,${0.75 * wave})`);
  g.addColorStop(1, "rgba(255,40,40,0)");
  ctx.save();
  if (night) ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(px - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.fillStyle = wave > 0.25 ? "#fff1ea" : "#a8201c";
  ctx.beginPath();
  ctx.arc(px, y, Math.max(1.9, 2.2 / scale), 0, Math.PI * 2);
  ctx.fill();
}
