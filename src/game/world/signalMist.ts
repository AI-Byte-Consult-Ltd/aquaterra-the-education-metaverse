/** The bank of cloud that hides Signal Isle: a heap of soft clouds over the whole island, painted once and then only moved. */
import { rng as rngOf } from "./noise";

/** One place of the isle on the map picture at sea level, and how high the cloud stands there. */
export interface Puff { px: number; py: number; top: number }
export interface Bank { img: HTMLCanvasElement; x: number; y: number; w: number; h: number; puff: HTMLCanvasElement }

const SCALE = 0.25;
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** One cloud: bright on top, blue-grey below, soft all around. */
function cloud(day: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const lit = mix([96, 110, 150], [252, 252, 255], day), low = mix([52, 62, 98], [200, 210, 228], day);
  const r = rngOf(11);
  const blob = (x: number, y: number, s: number, col: number[], a: number) => {
    const q = g.createRadialGradient(x, y, 0, x, y, s);
    q.addColorStop(0, `rgba(${col},${a})`);
    q.addColorStop(0.5, `rgba(${col},${a * 0.62})`);
    q.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = q;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  };
  for (let i = 0; i < 9; i++) blob(34 + r() * 60, 66 + r() * 18, 22 + r() * 16, low, 0.7);
  for (let i = 0; i < 12; i++) blob(30 + r() * 68, 42 + r() * 24, 15 + r() * 14, mix(low, lit, 0.75), 0.6);
  for (let i = 0; i < 9; i++) blob(38 + r() * 52, 34 + r() * 16, 10 + r() * 12, lit, 0.7);
  return c;
}

/** A bank of cloud; puffs in any order. */
export function makeBank(puffs: Puff[], day: number): Bank {
  const puff = cloud(day);
  const x0 = Math.min(...puffs.map((p) => p.px)) - 160, x1 = Math.max(...puffs.map((p) => p.px)) + 160;
  const y0 = Math.min(...puffs.map((p) => p.py - p.top)) - 160, y1 = Math.max(...puffs.map((p) => p.py)) + 120;
  const img = document.createElement("canvas");
  img.width = Math.ceil((x1 - x0) * SCALE);
  img.height = Math.ceil((y1 - y0) * SCALE);
  const g = img.getContext("2d")!;
  g.setTransform(SCALE, 0, 0, SCALE, -x0 * SCALE, -y0 * SCALE);
  const r = rngOf(5);
  for (const p of [...puffs].sort((a, b) => a.py - b.py)) {
    const size = 74 + Math.min(1, p.top / 150) * 130;
    for (let z = Math.min(14, p.top); z <= p.top; z += size * 0.3) {
      const s = size * (0.8 + r() * 0.5), dx = (r() - 0.5) * 46;
      const w = r() < 0.5 ? -1 : 1;
      g.save();
      g.translate(p.px + dx, p.py - z);
      g.scale(w, 1);
      g.globalAlpha = 0.5 + 0.2 * Math.min(1, z / 60);
      g.drawImage(puff, -s, -s * 0.62, s * 2, s * 1.24);
      g.restore();
    }
  }
  // long soft shadows over the whole of it, so that it lies there in waves
  g.globalCompositeOperation = "source-atop";
  const dark = mix([24, 32, 62], [132, 152, 190], day);
  for (const p of puffs) {
    if (r() > 0.16) continue;
    const s = 130 + r() * 170, x = p.px, y = p.py - p.top * 0.7;
    const q = g.createRadialGradient(0, 0, 0, 0, 0, s);
    q.addColorStop(0, `rgba(${dark},0.2)`);
    q.addColorStop(1, `rgba(${dark},0)`);
    g.save();
    g.translate(x, y);
    g.scale(1, 0.42);
    g.fillStyle = q;
    g.fillRect(-s, -s, s * 2, s * 2);
    g.restore();
  }
  return { img, x: x0, y: y0, w: img.width / SCALE, h: img.height / SCALE, puff };
}
