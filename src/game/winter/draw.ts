/** Winter on the map: colours under snow, strings of lights, fir trees and falling flakes. */
import type { RGB } from "../world/palette";

export const BULBS = ["#ff4d4d", "#ffd24a", "#4be38a", "#5ab8ff", "#ff8ad8"];
const SNOW: RGB = [240, 246, 255];

/** A colour with a share `k` of snow on it. */
export const snowed = (c: readonly number[], k: number): RGB => [0, 1, 2].map((j) => Math.round(c[j] + (SNOW[j] - c[j]) * k)) as RGB;

/** A string of lights along screen points, one bulb about every `gap` px, sagging a little between the ends. */
export function drawLights(ctx: CanvasRenderingContext2D, pts: [number, number][], night: boolean, seed = 0, gap = 2.6) {
  let k = seed;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / gap));
    for (let j = 0; j < n; j++, k++) {
      const t = (j + 0.5) / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 0.9;
      const col = BULBS[k % BULBS.length];
      if (night) {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A fir standing at (x, y), `h` px tall: three tiers with snow on them; `lit` adds baubles and a star. */
export function drawFir(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, o: { lit?: boolean; night?: boolean; green?: string; snow?: boolean; seed?: number } = {}) {
  const w = h * 0.36;
  ctx.fillStyle = "#6b4a2e";
  ctx.fillRect(x - h * 0.05, y - h * 0.14, h * 0.1, h * 0.14);
  const tiers = [[0.1, 0.55, 1], [0.34, 0.78, 0.78], [0.58, 1, 0.54]];
  for (const [lo, hi, k] of tiers) {
    ctx.fillStyle = o.green ?? (o.night ? "#1d5a3a" : "#2b7d4b");
    ctx.beginPath();
    ctx.moveTo(x, y - h * hi);
    ctx.lineTo(x + w * k, y - h * lo);
    ctx.quadraticCurveTo(x, y - h * (lo - 0.05), x - w * k, y - h * lo);
    ctx.closePath();
    ctx.fill();
    if (o.snow === false) continue;
    // snow on the left slope
    ctx.strokeStyle = o.night ? "rgba(200,216,240,0.85)" : "rgba(255,255,255,0.95)";
    ctx.lineWidth = Math.max(0.4, h * 0.05);
    ctx.beginPath();
    ctx.moveTo(x - w * k * 0.12, y - h * (hi - 0.08));
    ctx.lineTo(x - w * k * 0.86, y - h * (lo + 0.02));
    ctx.stroke();
  }
  if (!o.lit) return;
  const r = Math.max(0.55, h * 0.05);
  const spots = [[-0.45, 0.2], [0.1, 0.17], [0.55, 0.21], [-0.2, 0.42], [0.32, 0.45], [0.02, 0.66]];
  spots.forEach(([dx, dy], j) => {
    ctx.fillStyle = BULBS[(j + (o.seed ?? 0)) % BULBS.length];
    ctx.beginPath();
    ctx.arc(x + dx * w, y - h * dy, r, 0, Math.PI * 2);
    ctx.fill();
  });
  // the star
  const sy = y - h * 1.03;
  if (o.night) {
    ctx.fillStyle = "rgba(255,220,110,0.35)";
    ctx.beginPath();
    ctx.arc(x, sy, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffd84a";
  ctx.beginPath();
  for (let j = 0; j < 10; j++) {
    const a = -Math.PI / 2 + (j * Math.PI) / 5;
    const q = h * (j % 2 ? 0.05 : 0.12);
    ctx.lineTo(x + Math.cos(a) * q, sy + Math.sin(a) * q);
  }
  ctx.closePath();
  ctx.fill();
}

const FLAKES = 190;
const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Falling snow over the whole view (screen px): three depths, each drawn in one stroke of the pen. */
export function drawSnowfall(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  const n = Math.round(FLAKES * Math.min(1.6, Math.max(0.6, (w * h) / 500_000)));
  const s = time / 1000;
  for (let d = 0; d < 3; d++) {
    const r = 1.1 + d * 0.8;
    const v = 16 + d * 14;
    ctx.fillStyle = `rgba(255,255,255,${0.5 + d * 0.16})`;
    ctx.beginPath();
    for (let i = d; i < n; i += 3) {
      const y = ((rnd(i, 1) * (h + 20) + s * v * (0.8 + rnd(i, 2) * 0.4)) % (h + 20)) - 10;
      const x = (((rnd(i, 3) * (w + 40) + Math.sin(s * (0.3 + rnd(i, 4) * 0.5) + i) * 14 + s * 5) % (w + 40)) + (w + 40)) % (w + 40) - 20;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}
