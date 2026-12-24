/**
 * Farms on the world map: what grows on each plot, drawn on its tiles.
 * Land fields show tilled rows that sprout, grow, ripen in the crop's colour and wilt;
 * sea farms show net pens on buoys, with fish or shells showing as they grow.
 */

import { drawFir } from "../winter/draw";

/** One field on the map: crop, planted and ripe times (unix seconds). */
export interface MapField {
  crop: string;
  planted: number;
  ready: number;
}

export type FieldStage = "sprout" | "growing" | "ripe" | "wilted";

/** Growth 0..1 and the stage of a field at `now` (unix seconds). */
export function fieldStage(f: MapField, now: number, wiltHours: number): { grow: number; stage: FieldStage } {
  const span = Math.max(1, f.ready - f.planted);
  const grow = Math.min(1, Math.max(0, (now - f.planted) / span));
  if (now >= f.ready + wiltHours * 3600) return { grow: 1, stage: "wilted" };
  if (now >= f.ready) return { grow: 1, stage: "ripe" };
  return { grow, stage: grow < 0.25 ? "sprout" : "growing" };
}

/** Colour of the ripe crop: flowers, fruit, berries, grain, leaves. */
const RIPE: Record<string, string> = {
  rose: "#e0284a",
  tulip: "#ff6fa8",
  sunflower: "#ffcc1f",
  lavender: "#a07be6",
  strawberry: "#ff3b3b",
  grape: "#7b3fa8",
  apple: "#e8402c",
  orange: "#ff9a1f",
  carrot: "#ff8a24",
  potato: "#c9a66b",
  tomato: "#f0412e",
  pumpkin: "#ff8f1a",
  wheat: "#e9c25a",
  rice: "#e3b93c",
  tea: "#2f8f4a",
  coffee: "#b3262e",
  pine: "#1f7a45",
  mussel: "#3a3f66",
  shrimp: "#ff8a7a",
  fish: "#c8d8e6",
  saffron: "#9a5be0",
  truffle: "#4a3428",
  vanilla: "#f3e3a2",
  pearl: "#f4f0ff",
  kelp: "#4fd08a",
};

/** Crops that grow as bushes or small trees rather than low rows. */
const BUSH = new Set(["apple", "orange", "grape", "tea", "coffee"]);

const SOIL = "rgba(108,72,44,0.78)";
const FURROW = "rgba(70,44,26,0.55)";
const LEAF = ["#6fbf4a", "#4fa83c", "#3d8f34"];
const DRY = "#9c8a5a";

/**
 * Draw the field on one tile. (px, py) is the top corner of the tile's diamond,
 * tw and th its width and height, i the world tile (for a steady jitter).
 */
export function drawFieldTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tw: number,
  th: number,
  i: number,
  f: MapField,
  stage: { grow: number; stage: FieldStage },
  water: boolean,
  night: boolean,
  time: number,
) {
  const hw = tw / 2;
  const hh = th / 2;
  // a point inside the diamond at (u, v) in 0..1
  const P = (u: number, v: number) => ({ x: px + (u - v) * hw, y: py + (u + v) * hh });
  const dim = night ? 0.65 : 1;
  ctx.save();
  ctx.globalAlpha = dim;
  if (water && f.crop === "kelp") drawKelp(ctx, P, i, stage, time);
  else if (water) drawPen(ctx, P, i, f, stage, time);
  else if (f.crop === "rice") drawPaddy(ctx, P, i, stage, time);
  else if (f.crop === "pine") drawPines(ctx, P, i, stage, night);
  else drawRows(ctx, P, i, f, stage);
  ctx.restore();
}

function drawRows(ctx: CanvasRenderingContext2D, P: (u: number, v: number) => { x: number; y: number }, i: number, f: MapField, s: { grow: number; stage: FieldStage }) {
  // tilled soil, inset a little so the plot border still shows
  const a = P(0.06, 0.06), b = P(0.94, 0.06), c = P(0.94, 0.94), d = P(0.06, 0.94);
  ctx.fillStyle = SOIL;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
  // furrows along u
  ctx.strokeStyle = FURROW;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (const v of [0.25, 0.5, 0.75]) {
    const p0 = P(0.1, v), p1 = P(0.9, v);
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
  }
  ctx.stroke();
  const ripe = RIPE[f.crop] ?? "#e0c050";
  const bush = BUSH.has(f.crop);
  const wheat = f.crop === "wheat";
  const h = (bush ? 7 : wheat ? 5 : 3.6) * (0.25 + 0.75 * s.grow);
  const jit = ((i * 2654435761) >>> 0) % 5;
  const rows = bush ? [0.3, 0.7] : [0.25, 0.5, 0.75];
  const cols = bush ? [0.3, 0.7] : [0.18, 0.42, 0.66, 0.88];
  for (let r = 0; r < rows.length; r++) {
    for (let k = 0; k < cols.length; k++) {
      const q = P(cols[k] + ((jit + k) % 3) * 0.015, rows[r]);
      const leaf = s.stage === "wilted" ? DRY : LEAF[(jit + r + k) % LEAF.length];
      if (s.stage === "sprout") {
        ctx.fillStyle = leaf;
        ctx.fillRect(q.x - 0.6, q.y - 1.6, 1.2, 1.6);
        continue;
      }
      if (wheat) {
        // stalks that turn golden
        ctx.strokeStyle = s.stage === "ripe" ? ripe : s.stage === "wilted" ? DRY : leaf;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const dx of [-1.2, 0, 1.2]) {
          ctx.moveTo(q.x + dx, q.y);
          ctx.lineTo(q.x + dx * 1.3, q.y - h);
        }
        ctx.stroke();
        continue;
      }
      // a stem and a leafy crown
      ctx.strokeStyle = leaf;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      ctx.lineTo(q.x, q.y - h * 0.6);
      ctx.stroke();
      ctx.fillStyle = leaf;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y - h * 0.7, (bush ? 3.2 : 1.8) * (0.4 + 0.6 * s.grow), (bush ? 2.6 : 1.3) * (0.4 + 0.6 * s.grow), 0, 0, Math.PI * 2);
      ctx.fill();
      // flowers and fruit show their colour as they ripen
      if (s.stage === "ripe" || (s.stage === "growing" && s.grow > 0.7)) {
        ctx.fillStyle = s.stage === "ripe" ? ripe : shadeHex(ripe, 0.55);
        const dots = bush ? 3 : 1;
        for (let t = 0; t < dots; t++) {
          const ox = bush ? [-1.6, 1.4, 0][t] : 0;
          const oy = bush ? [0, 0.4, -1.4][t] : 0;
          ctx.beginPath();
          ctx.arc(q.x + ox, q.y - h * 0.8 + oy, bush ? 0.9 : 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

/** Fir trees in snow: seedlings first, decorated when they are ready. */
function drawPines(ctx: CanvasRenderingContext2D, P: (u: number, v: number) => { x: number; y: number }, i: number, s: { grow: number; stage: FieldStage }, night: boolean) {
  const a = P(0.06, 0.06), b = P(0.94, 0.06), c = P(0.94, 0.94), d = P(0.06, 0.94);
  ctx.fillStyle = night ? "#8fa0bd" : "#e6eef8";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
  const h = 2.6 + 7.4 * s.grow;
  for (const [u, v] of [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]]) {
    const q = P(u, v);
    drawFir(ctx, q.x, q.y, h, { night, lit: s.stage === "ripe", green: s.stage === "wilted" ? DRY : undefined, snow: s.stage !== "sprout", seed: i + Math.round(u * 10) });
  }
}

/**
 * A rice paddy: a flooded terrace inside an earth bund. Seedlings stand in open water that mirrors the
 * sky, then the green closes over it, turns gold with drooping ears, and dries to stubble if left.
 */
function drawPaddy(ctx: CanvasRenderingContext2D, P: (u: number, v: number) => { x: number; y: number }, i: number, s: { grow: number; stage: FieldStage }, time: number) {
  const quad = (m: number, fill: string) => {
    const a = P(m, m), b = P(1 - m, m), c = P(1 - m, 1 - m), d = P(m, 1 - m);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fill();
  };
  const jit = ((i * 2654435761) >>> 0) % 5;
  const dry = s.stage === "wilted";
  quad(0.02, "#7d6138"); // the bund
  quad(0.05, "#8fae4c"); // grass on top of it
  quad(0.11, dry ? "#8a7348" : "#5f9fb4"); // mud or water
  if (!dry) {
    quad(0.2, "rgba(176,218,226,0.45)"); // the sky in the water
    // a glint that drifts slowly across
    const g = ((time / 5200 + jit / 5) % 1) * 0.6 + 0.2;
    const g0 = P(g - 0.08, 0.36), g1 = P(g + 0.1, 0.36);
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(g0.x, g0.y);
    ctx.lineTo(g1.x, g1.y);
    ctx.stroke();
  }
  // the crop closes over the water as it grows
  if (s.stage === "growing") quad(0.13, `rgba(86,158,62,${(0.55 * s.grow).toFixed(2)})`);
  if (s.stage === "ripe") quad(0.13, "rgba(206,164,52,0.7)");
  const h = 1.8 + 4.6 * s.grow;
  const sway = dry ? 0 : Math.sin(time / 900 + i) * 0.35 * s.grow;
  for (const v of [0.24, 0.42, 0.6, 0.78]) {
    for (const u of [0.2, 0.36, 0.52, 0.68, 0.84]) {
      const q = P(u, v);
      const col = dry ? DRY : s.stage === "ripe" ? (jit % 2 ? "#f0cc55" : RIPE.rice) : s.stage === "sprout" ? "#8fd14f" : LEAF[(jit + Math.round(u * 10)) % LEAF.length];
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      if (dry) {
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x + 0.5, q.y - 1.8);
      } else {
        for (const dx of [-1.1, 0, 1.1]) {
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x + dx + sway, q.y - h * (dx ? 0.85 : 1));
        }
      }
      ctx.stroke();
      if (s.stage === "ripe") {
        // heavy ears bend over
        ctx.strokeStyle = "#ffe08a";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(q.x + sway, q.y - h);
        ctx.quadraticCurveTo(q.x + 1.6 + sway, q.y - h - 0.6, q.x + 2.3 + sway, q.y - h + 1.6);
        ctx.stroke();
      }
    }
  }
}

/** Seaweed: ropes between floats, with ribbons that grow longer and sway in the current. */
function drawKelp(ctx: CanvasRenderingContext2D, P: (u: number, v: number) => { x: number; y: number }, i: number, s: { grow: number; stage: FieldStage }, time: number) {
  const dry = s.stage === "wilted";
  const len = 1.2 + 5.4 * s.grow;
  for (const v of [0.24, 0.5, 0.76]) {
    const a = P(0.12, v), b = P(0.88, v);
    ctx.strokeStyle = "rgba(240,235,210,0.85)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const q = P(0.2 + k * 0.12, v);
      const sway = dry ? 0 : Math.sin(time / 800 + i + k * 0.9 + v * 7) * 1.1 * s.grow;
      ctx.strokeStyle = dry ? "#7a7a4a" : s.stage === "ripe" ? (k % 2 ? RIPE.kelp : "#2f9e63") : k % 2 ? "#2f8f5a" : "#1f6f4a";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      ctx.bezierCurveTo(q.x + 1.1, q.y + len * 0.35, q.x - 1.1 + sway, q.y + len * 0.7, q.x + sway, q.y + len);
      ctx.stroke();
    }
    ctx.fillStyle = s.stage === "ripe" ? "#3ee07a" : dry ? "#9a9a9a" : "#ff8a3d";
    for (const q of [a, b]) {
      ctx.beginPath();
      ctx.arc(q.x, q.y - 0.7, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPen(ctx: CanvasRenderingContext2D, P: (u: number, v: number) => { x: number; y: number }, i: number, f: MapField, s: { grow: number; stage: FieldStage }, time: number) {
  const jit = ((i * 2654435761) >>> 0) % 7;
  // a round net pen in the middle of the tile, with a floating ring
  const c = P(0.5, 0.5);
  const rx = P(0.85, 0.5).x - c.x;
  const ry = P(0.5, 0.85).y - c.y;
  ctx.fillStyle = "rgba(20,60,90,0.35)";
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, rx, ry * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  // net mesh
  ctx.strokeStyle = "rgba(230,240,250,0.35)";
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  for (const t of [-0.5, 0, 0.5]) {
    ctx.moveTo(c.x + t * rx, c.y - ry * 0.85 * Math.sqrt(1 - t * t));
    ctx.lineTo(c.x + t * rx, c.y + ry * 0.85 * Math.sqrt(1 - t * t));
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(240,240,235,0.9)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, rx, ry * 0.9, 0, 0, Math.PI * 2);
  ctx.stroke();
  // what grows inside
  const col = s.stage === "wilted" ? "#7a7a6a" : RIPE[f.crop] ?? "#c8d8e6";
  const count = s.stage === "sprout" ? 2 : 2 + Math.round(s.grow * 4);
  const size = 0.5 + 0.9 * s.grow;
  for (let k = 0; k < count; k++) {
    const ang = (k / count) * Math.PI * 2 + (f.crop === "fish" ? time / 1600 : 0) + jit;
    const x = c.x + Math.cos(ang) * rx * 0.5;
    const y = c.y + Math.sin(ang) * ry * 0.45;
    ctx.fillStyle = col;
    ctx.beginPath();
    if (f.crop === "mussel") ctx.ellipse(x, y, 1.2 * size, 0.7 * size, 0.6, 0, Math.PI * 2);
    else if (f.crop === "shrimp") ctx.arc(x, y, 0.9 * size, Math.PI * 0.2, Math.PI * 1.6);
    else ctx.ellipse(x, y, 1.5 * size, 0.6 * size, ang + Math.PI / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // buoys: white when growing, green when ripe, grey when wilting
  const buoy = s.stage === "ripe" ? "#3ee07a" : s.stage === "wilted" ? "#9a9a9a" : "#ffffff";
  ctx.fillStyle = buoy;
  for (const [u, v] of [[0.15, 0.5], [0.85, 0.5], [0.5, 0.15], [0.5, 0.85]]) {
    const b = P(u, v);
    ctx.beginPath();
    ctx.arc(b.x, b.y - 0.8, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Flat colour of a field seen from afar. */
export function fieldTint(crop: string, stage: FieldStage, water: boolean): string {
  if (water) return stage === "ripe" ? "rgba(62,224,122,0.35)" : "rgba(8,58,92,0.42)";
  if (crop === "rice" && stage === "sprout") return "rgba(95,159,180,0.75)"; // open water
  if (stage === "sprout") return "rgba(108,72,44,0.6)";
  if (stage === "wilted") return "rgba(156,138,90,0.6)";
  if (stage === "ripe") return hexA(RIPE[crop] ?? "#e0c050", 0.6);
  return "rgba(79,168,60,0.6)";
}

function hexA(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function shadeHex(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k + 80 * (1 - k));
  const g = Math.round(((n >> 8) & 255) * k + 140 * (1 - k));
  const b = Math.round((n & 255) * k + 60 * (1 - k));
  return `rgb(${r},${g},${b})`;
}
