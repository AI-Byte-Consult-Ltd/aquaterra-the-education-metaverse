/**
 * The drawings of the 100 Founders of 2027: the golden lighthouse with its number, the two gifts for everyone, the wall
 * in Expo Park and the fireworks. Things are drawn like the rest of the decor: ground at 0, returns the top.
 */
import { glow, line, lit, oval, pillar, poly, shadow, slab, type C, type ThingLook } from "../home/thingParts";

const GOLD = "#f2b632";
const PALE = "#ffe9a8";
const NAVY = "#14264d";

const star = (ctx: C, x: number, y: number, r: number, points = 8, inner = 0.42, turn = 0) => {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn + (i * Math.PI) / points - Math.PI / 2;
    const q = i % 2 ? r * inner : r;
    ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  ctx.closePath();
};

export function drawGoldLight(ctx: C, time: number, { n, still }: ThingLook) {
  shadow(ctx, 12, 4);
  slab(ctx, 0, 10.5, 3.6, 2.4, "#c98a1c", "#ffe08a");
  slab(ctx, -2.4, 8.2, 2.8, 2.2, "#e9e2d2", "#fffaf0");
  // the tower: ivory and gold in turns, a little narrower with every ring
  const at = (y: number) => 5.6 - ((-y - 4.6) / 26) * 2.6;
  for (let i = 0; i < 6; i++) {
    const y0 = -4.6 - i * 4.4, y1 = y0 - 4.4;
    poly(ctx, -at(y0), y0, -at(y1), y1, at(y1), y1, at(y0), y0);
    lit(ctx, i % 2 ? GOLD : "#fff7e4", -6, 6);
  }
  // steps, door
  ctx.beginPath();
  ctx.roundRect(-1.7, -9.4, 3.4, 4.8, [1.7, 1.7, 0, 0]);
  ctx.fillStyle = NAVY;
  ctx.fill();
  // gallery with its rail
  ctx.beginPath();
  ctx.roundRect(-5, -32.4, 10, 1.6, 0.7);
  lit(ctx, "#d8951d", -5, 5);
  for (const x of [-4.4, -2.2, 2.2, 4.4]) line(ctx, "#a86a10", 0.45, x, -32.4, x, -34.4);
  line(ctx, "#ffd96b", 0.6, -4.7, -34.5, 4.7, -34.5);
  // the light turns: two soft beams that grow and shrink with the angle
  const a = time / 1500;
  for (const s of still ? [] : [0, Math.PI]) {
    const dx = Math.cos(a + s);
    const w = 26 * dx;
    const g = ctx.createLinearGradient(0, 0, w || 0.1, 0);
    g.addColorStop(0, "rgba(255,240,170,0.75)");
    g.addColorStop(1, "rgba(255,240,170,0)");
    poly(ctx, 0, -36.8, w, -41 + Math.sin(a + s) * 3, w, -32 + Math.sin(a + s) * 3);
    ctx.fillStyle = g;
    ctx.fill();
  }
  glow(ctx, 0, -36.6, 12 + Math.sin(time / 420) * 1.4, "255,222,120", 0.75);
  ctx.beginPath();
  ctx.roundRect(-2.9, -39.4, 5.8, 6.8, 0.8);
  lit(ctx, "#fff4c4", -3, 3, 0.12);
  for (const x of [-2.9, 0, 2.9]) line(ctx, "#a86a10", 0.5, x, -39.4, x, -32.6);
  ctx.beginPath();
  ctx.moveTo(-4, -39.2);
  ctx.quadraticCurveTo(-3.4, -43.6, 0, -44.2);
  ctx.quadraticCurveTo(3.4, -43.6, 4, -39.2);
  ctx.closePath();
  lit(ctx, GOLD, -4, 4);
  star(ctx, 0, -46.6, 2.9);
  lit(ctx, "#ffd95a", -3, 3, 0.2);
  if (n) {
    // the number on a shield on the front of the tower
    ctx.beginPath();
    ctx.moveTo(-4.6, -21.6);
    ctx.lineTo(4.6, -21.6);
    ctx.lineTo(4.6, -15.6);
    ctx.quadraticCurveTo(4.2, -12.6, 0, -11.2);
    ctx.quadraticCurveTo(-4.2, -12.6, -4.6, -15.6);
    ctx.closePath();
    ctx.fillStyle = NAVY;
    ctx.fill();
    ctx.strokeStyle = PALE;
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.save();
    // a thing facing left is mirrored: the number never is
    if (ctx.getTransform().a < 0) ctx.scale(-1, 1);
    ctx.fillStyle = PALE;
    ctx.font = `800 ${n > 99 ? 4.4 : 5.6}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(n), 0, -16.9);
    ctx.restore();
  }
  return -50;
}

export function drawGoldLantern(ctx: C, time: number) {
  shadow(ctx, 6, 2.2);
  slab(ctx, 0, 4.4, 1.6, 1.4, "#8a5a18", "#d9a441");
  pillar(ctx, 0, -1.2, 1.5, 21, "#b87a1c");
  line(ctx, "#d9a441", 1.1, 0, -21.6, 5.4, -22.6, 7.4, -20.4);
  const swing = Math.sin(time / 800) * 0.06;
  ctx.save();
  ctx.translate(7.4, -20.2);
  ctx.rotate(swing);
  glow(ctx, 0, 6, 12 + Math.sin(time / 500), "255,206,92", 0.7);
  poly(ctx, -3.4, 2.6, 0, 0, 3.4, 2.6);
  lit(ctx, GOLD, -3.4, 3.4);
  ctx.beginPath();
  ctx.moveTo(-3, 2.6);
  ctx.quadraticCurveTo(-4.6, 6.4, -2.6, 10);
  ctx.lineTo(2.6, 10);
  ctx.quadraticCurveTo(4.6, 6.4, 3, 2.6);
  ctx.closePath();
  lit(ctx, "#ffeeb0", -4, 4, 0.14);
  for (const x of [-1.3, 1.3]) line(ctx, "#d8951d", 0.5, x, 2.6, x * 1.3, 6.2, x, 10);
  ctx.beginPath();
  ctx.roundRect(-2.9, 9.8, 5.8, 1.3, 0.5);
  lit(ctx, GOLD, -3, 3);
  line(ctx, "#e4572e", 0.7, 0, 11, 0, 14.6);
  ctx.restore();
  return -24;
}

export function drawDawnStar(ctx: C, time: number) {
  shadow(ctx, 9, 3);
  slab(ctx, 0, 8, 2.8, 2, "#24407c", "#5d86cf");
  slab(ctx, -2, 5.6, 2, 1.8, "#d9a441", "#ffe39a");
  // a wave of glass that lifts the star
  ctx.beginPath();
  ctx.moveTo(-4.4, -3.6);
  ctx.bezierCurveTo(-5.6, -10, 2.6, -11, 0.4, -18);
  ctx.bezierCurveTo(5.8, -13, 5.4, -7.6, 3.6, -3.6);
  ctx.closePath();
  lit(ctx, "#46c4e8", -5, 5, 0.3);
  const y = -25 + Math.sin(time / 700) * 0.9;
  glow(ctx, 0, y, 16, "255,190,120", 0.6);
  star(ctx, 0, y, 8.4, 8, 0.46, Math.sin(time / 1900) * 0.2);
  lit(ctx, "#ffb648", -8, 8, 0.24);
  star(ctx, 0, y, 5, 8, 0.5, Math.PI / 8);
  lit(ctx, "#fff0b8", -5, 5, 0.1);
  return -35;
}

/** Half the width and the height of the wall at scale 1, for taps and pictures. */
export const WALL = { half: 41, height: 82 };

/** The wall of founders: a hundred niches, a gold plate in each that has its owner, the lighthouse above. */
export function drawWall(ctx: C, x: number, y: number, o: { taken: ReadonlySet<number>; night: boolean; zoom?: number; time?: number; /** Under the lighthouse. */ count?: string }) {
  const { taken, night } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(o.zoom ?? 1, o.zoom ?? 1);
  ctx.lineJoin = "round";
  oval(ctx, 2, 0, 43, 9);
  ctx.fillStyle = "rgba(16,30,30,0.28)";
  ctx.fill();
  const stone = night ? "#8d97b5" : "#efe6d2";
  slab(ctx, 0, 40, 8, 3, night ? "#5c6585" : "#cdbf9f", stone);
  // side towers
  for (const s of [-1, 1]) {
    pillar(ctx, s * 35, -4, 7, 45, stone);
    ctx.beginPath();
    ctx.roundRect(s * 35 - 4.6, -52, 9.2, 3.4, 0.8);
    lit(ctx, GOLD, s * 35 - 5, s * 35 + 5);
    if (night) glow(ctx, s * 35, -56, 12, "255,214,120", 0.8);
    oval(ctx, s * 35, -55, 2.6);
    lit(ctx, "#ffe9a8", s * 35 - 3, s * 35 + 3, 0.1);
  }
  // the wall itself with a crown that rises to the middle
  ctx.beginPath();
  ctx.moveTo(-31.5, -4);
  ctx.lineTo(-31.5, -46);
  ctx.quadraticCurveTo(-16, -47, -10, -52);
  ctx.quadraticCurveTo(0, -57, 10, -52);
  ctx.quadraticCurveTo(16, -47, 31.5, -46);
  ctx.lineTo(31.5, -4);
  ctx.closePath();
  lit(ctx, NAVY, -32, 32, 0.3);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  const w = 5.5, h = 3.4;
  for (let i = 0; i < 100; i++) {
    const cx = -28 + (i % 10) * 6.2, cy = -43.6 + Math.floor(i / 10) * 3.95;
    ctx.beginPath();
    ctx.rect(cx - w / 2 + 0.1, cy - h / 2, w, h);
    if (taken.has(i + 1)) {
      ctx.fillStyle = (i * 7) % 3 ? "#ffcf4d" : "#ffe08a";
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.fillRect(cx - w / 2 + 0.5, cy - h / 2 + 0.4, w * 0.5, 0.6);
    } else {
      ctx.fillStyle = "rgba(150,186,240,0.17)";
      ctx.fill();
      ctx.strokeStyle = "rgba(170,200,250,0.32)";
      ctx.lineWidth = 0.25;
      ctx.stroke();
    }
  }
  if (night) glow(ctx, 0, -25, 40, "255,206,110", 0.16 + 0.24 * (taken.size / 100));
  ctx.save();
  ctx.translate(0, -52.5);
  ctx.scale(0.62, 0.62);
  drawGoldLight(ctx, o.time ?? 900, { hue: 40 });
  ctx.restore();
  ctx.restore();
}

/** Bursts over a point of the map, worked out from the clock: nothing to keep. `k`: size of the show in map pixels. */
const COLOURS = ["255,214,96", "120,226,255", "255,132,150", "190,150,255", "150,255,190"];
export function drawFireworks(ctx: C, x: number, y: number, k: number, time: number) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const span = 2600;
    const at = time / span + i * 0.31;
    const p = at % 1;
    const seed = Math.floor(at) * 13 + i * 7;
    const rnd = (m: number) => (((seed + 1) * m * 9301 + 49297) % 233280) / 233280;
    const bx = x + (rnd(3) - 0.5) * 190 * k, by = y - (30 + rnd(5) * 95) * k;
    const rgb = COLOURS[seed % COLOURS.length];
    if (p < 0.28) {
      // the rocket climbs
      const q = p / 0.28, e = 1 - (1 - q) * (1 - q);
      const ry = y + (by - y) * e;
      ctx.strokeStyle = `rgba(255,232,170,${0.8 - q * 0.4})`;
      ctx.lineWidth = 1.4 * k;
      ctx.beginPath();
      ctx.moveTo(bx, ry + 13 * k * (1 - q * 0.6));
      ctx.lineTo(bx, ry);
      ctx.stroke();
      continue;
    }
    const q = (p - 0.28) / 0.72;
    const r = (26 + rnd(11) * 22) * k * (1 - Math.pow(1 - q, 3));
    const fall = 16 * k * q * q;
    const fade = Math.max(0, 1 - q);
    if (q < 0.25) glow(ctx, bx, by, 34 * k, rgb, 0.7 * (1 - q * 4));
    ctx.strokeStyle = `rgba(${rgb},${fade})`;
    ctx.fillStyle = `rgba(255,255,255,${fade})`;
    ctx.lineWidth = 1.5 * k;
    const rays = 16 + (seed % 3) * 4;
    for (let j = 0; j < rays; j++) {
      const a = (j / rays) * Math.PI * 2;
      const len = j % 2 ? r : r * 0.66;
      const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len + fall;
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(a) * len * 0.72, by + Math.sin(a) * len * 0.72 + fall * 0.7);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, 1.1 * k, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
