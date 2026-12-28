/**
 * Everything that stands on Expo Hills besides its monuments: trees, lamps, lotuses, lantern strings, the basket boats
 * of the rice workers and the great wall. Where each one stands comes from tools/expo-hills (hillsLand.json).
 * Drawn in map pixels of the current view, back to front.
 */
import { P, rgb, type Tools } from "./hillsArt";
import type { Pt, Tone } from "./monuments";

export const THING_KINDS = ["round", "pine", "cypress", "blossom", "bamboo", "palm", "lamp", "basket", "lotus", "string", "wall", "gate", "fly"] as const;
export type ThingKind = (typeof THING_KINDS)[number];
/** Half width and height at size 1, for the search of what is in sight. The light of a lamp reaches further than its post. */
export const THING_BOX: Record<ThingKind, [number, number]> = {
  round: [9, 17], pine: [7, 23], cypress: [5, 24], blossom: [8, 17], bamboo: [14, 28], palm: [10, 20], lamp: [21, 26], basket: [15, 16],
  lotus: [8, 9], string: [60, 60], wall: [40, 60], gate: [40, 60], fly: [5, 5],
};

const BLUE: Tone = [58, 96, 150], SKIN: Tone = [232, 184, 142], STRAW: Tone = [238, 212, 146], OAR: Tone = [130, 88, 52], REED: Tone = [186, 134, 74];
const STONE: Tone = [190, 172, 142], WOOD: Tone = [120, 72, 46], GOLD: Tone = [240, 194, 84];
const PAPER: Tone[] = [[232, 58, 44], [246, 186, 60], [236, 110, 150], [70, 160, 150]];
const GREEN: Tone[] = [[86, 148, 74], [104, 164, 78], [70, 132, 76], [128, 172, 72]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A point of the land: where it is on the picture without its height, and the height. */
export interface Foot { x: number; y: number; z: number }

export function drawThing(ctx: CanvasRenderingContext2D, T: Tools, kind: ThingKind, a: Foot, b: Foot | null, s: number, v: number, night: boolean, flip: boolean) {
  const dim = night ? 0.5 : 1;
  const x = a.x, y = a.y - a.z;
  const blob = (bx: number, by: number, rx: number, ry: number, c: Tone, k = 1) => T.dot(bx, by, rx, rgb(night ? [c[0] * 0.8, c[1] * 0.92, c[2] * 1.15] : c, k * dim), ry);
  const foot = (r: number) => T.dot(x + 1.5, y + 0.5, r, "rgba(20,40,30,0.25)", r / 2);
  switch (kind) {
    case "round": {
      const c = GREEN[v % 4];
      foot(6 * s);
      T.path([[x, y], [x, y - 7 * s]], rgb([112, 78, 58], dim), 1.5 * s);
      blob(x + 1.4 * s, y - 9.5 * s, 6 * s, 5.4 * s, c, 0.76);
      blob(x - 1.6 * s, y - 11 * s, 5.4 * s, 5 * s, c, 0.98);
      blob(x - 2.4 * s, y - 13 * s, 3 * s, 2.4 * s, c, 1.24);
      break;
    }
    case "pine":
      foot(5 * s);
      T.path([[x, y], [x, y - 5 * s]], rgb([104, 72, 54], dim), 1.4 * s);
      for (let i = 0; i < 3; i++) {
        const f = y - 3.5 * s - i * 5 * s, w = (6 - i * 1.4) * s;
        T.poly([[x - w, f], [x, f + 1.6 * s], [x, f - 8.6 * s]], rgb([72, 134, 88], dim * 1.06));
        T.poly([[x, f + 1.6 * s], [x + w, f], [x, f - 8.6 * s]], rgb([72, 134, 88], dim * 0.72));
      }
      break;
    case "cypress":
      foot(4.4 * s);
      blob(x, y - 11 * s, 3.5 * s, 11 * s, [54, 112, 72]);
      blob(x - 1.1 * s, y - 13 * s, 1.6 * s, 8 * s, [92, 156, 98]);
      break;
    case "blossom": {
      const c: Tone = night ? [216, 130, 160] : [240, 166, 186];
      foot(5.6 * s);
      T.path([[x, y], [x, y - 7 * s]], rgb([112, 78, 58], dim), 1.4 * s);
      blob(x - 2.8 * s, y - 9 * s, 4 * s, 3.4 * s, c, 0.92);
      blob(x + 2.8 * s, y - 9.4 * s, 4 * s, 3.4 * s, c, 0.82);
      blob(x, y - 12 * s, 4.6 * s, 3.8 * s, c, 1.04);
      break;
    }
    case "bamboo":
      foot(5 * s);
      for (let i = -2; i <= 2; i++) {
        const l = 19 + ((i * 7 + 20) % 6), tx = x + i * 3.4 * s;
        ctx.strokeStyle = rgb([134, 174, 76], dim * (1 - (i + 2) * 0.06));
        ctx.lineWidth = s;
        ctx.beginPath();
        ctx.moveTo(x + i * 1.3 * s, y);
        ctx.quadraticCurveTo(x + i * 1.5 * s, y - l * 0.7 * s, tx, y - l * s);
        ctx.stroke();
        for (let k = 0; k < 5; k++) {
          const f = 0.45 + k * 0.13, bx = lerp(x + i * 1.3 * s, tx, f * f), by = y - l * s * f;
          T.path([[bx, by], [bx + (k % 2 ? 4 : -4) * s, by + 1.8 * s]], rgb([112, 172, 74], dim * (k % 2 ? 0.85 : 1.1)), 1.3 * s);
        }
      }
      break;
    case "palm": {
      foot(4 * s);
      ctx.strokeStyle = rgb([140, 104, 66], dim);
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 0.4 * s, y - 8 * s, x + 2.6 * s, y - 14 * s);
      ctx.stroke();
      const tx = x + 2.6 * s, ty = y - 14 * s;
      for (let k = 0; k < 8; k++) {
        const g = -Math.PI * (-0.12 + (k / 7) * 1.24);
        T.path([[tx, ty], [tx + Math.cos(g) * 4 * s, ty - 1.6 * s + Math.sin(g) * 2.4 * s], [tx + Math.cos(g) * 7.4 * s, ty + 1.8 * s + Math.sin(g) * 2 * s]], rgb([74, 146, 74], dim * (k % 2 ? 1.14 : 0.86)), 1.5 * s);
      }
      break;
    }
    case "lamp":
      T.path([[x, y], [x, y - 11]], rgb([70, 74, 86], night ? 0.8 : 1), 0.8);
      if (night) {
        T.glow(x, y, 20, [255, 206, 120], 0.35, 0.5);
        T.glow(x, y - 11.6, 13, [255, 222, 140], 0.75);
      }
      T.dot(x, y - 11.8, 1.5, night ? "rgb(255,240,190)" : "rgb(255,250,232)");
      break;
    case "basket": {
      // the round Vietnamese basket boat with a worker in a cone hat and one oar
      const k = night ? 0.75 : 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(v ? -s : s, s);
      T.dot(0, 1.4, 8, "rgba(255,255,255,0.35)", 3.6);
      T.dot(0, 0, 6.4, rgb(REED, 0.72 * k), 3.6);
      T.dot(0, -1.6, 6.6, rgb(REED, 1.15 * k), 3.3);
      T.dot(0, -1.4, 5.4, rgb(REED, 0.5 * k), 2.4);
      T.poly([[-2.4, -1], [2.4, -1], [1.7, -8], [-1.7, -8]], rgb(BLUE, k));
      T.dot(0, -9.4, 1.8, rgb(SKIN, k));
      T.poly([[-4.6, -9.4], [4.6, -9.4], [0, -13.6]], rgb(STRAW, k));
      T.poly([[0.6, -9.4], [4.6, -9.4], [0, -13.6]], rgb(STRAW, 0.84 * k));
      T.path([[-1.6, -6.4], [4.4, -5.4]], rgb(SKIN, k), 1);
      T.path([[2.4, -10.6], [8.6, 2]], rgb(OAR, k), 0.9);
      T.dot(8.6, 2, 1.1, rgb(OAR, k), 2);
      if (night) {
        T.glow(-4, -4, 10, [255, 190, 100], 0.8);
        T.dot(-4, -4, 1, "rgb(255,220,140)");
      }
      ctx.restore();
      break;
    }
    case "lotus":
      T.dot(x, y, 3.2, rgb([84, 160, 90], dim * 1.05), 1.6);
      if (v) {
        if (night) T.glow(x, y - 1.5, 7, [255, 150, 190], 0.55);
        for (const d of [-1.3, 1.3, 0]) T.dot(x + d, y - 1.6 - (d ? 0 : 0.5), 1.05, d ? "rgb(240,146,180)" : "rgb(255,206,222)", 1.7);
      }
      break;
    case "string": {
      // paper lanterns between two poles
      for (const p of [a, b!]) T.path([[p.x, p.y - p.z], [p.x, p.y - p.z - 20]], rgb(WOOD, dim), 1);
      const f = (t: number): Pt => [lerp(a.x, b!.x, t), lerp(a.y - a.z, b!.y - b!.z, t) - 20 + Math.sin(t * Math.PI) * 6];
      T.path(Array.from({ length: 11 }, (_, i) => f(i / 10)), "rgba(60,40,30,0.7)", 0.5);
      for (let i = 1; i < 8; i++) {
        const [lx, ly] = f(i / 8);
        T.lantern(lx, ly + 2.6, 1, PAPER[i % 4]);
      }
      break;
    }
    case "wall": {
      const [l, r] = a.x <= b!.x ? [a, b!] : [b!, a];
      const h = 13, w = 2.6, n = night ? 0.72 : 1;
      const at = (q: Foot, side: number, z: number): Pt => [q.x, q.y + side * w - q.z - z];
      T.poly([at(l, -1, h + 2), at(r, -1, h + 2), at(r, -1, h - 3), at(l, -1, h - 3)], rgb(STONE, 0.7 * n));
      T.poly([at(l, 1, h), at(r, 1, h), at(r, -1, h), at(l, -1, h)], rgb([224, 208, 176], n));
      T.poly([at(l, 1, -5), at(r, 1, -5), at(r, 1, h + 1), at(l, 1, h + 1)], rgb(STONE, (r.y > l.y ? 0.98 : 0.84) * n));
      T.path([at(l, 1, h - 2), at(r, 1, h - 2)], "rgba(110,90,62,0.5)", 0.5);
      T.path([at(l, 1, 4), at(r, 1, 4)], "rgba(110,90,62,0.3)", 0.4);
      const N = Math.max(1, Math.round(Math.hypot(r.x - l.x, r.y - l.y) / 3.4));
      const mid = (t: number): Foot => ({ x: lerp(l.x, r.x, t), y: lerp(l.y, r.y, t), z: lerp(l.z, r.z, t) });
      for (let k = 0; k < N; k++) {
        const p = mid((k + 0.25) / N), q = mid((k + 0.75) / N);
        T.poly([at(p, 1, h), at(q, 1, h), at(q, 1, h + 3), at(p, 1, h + 3)], rgb(STONE, 1.1 * n));
      }
      break;
    }
    case "gate": {
      // the gate between Expo Park and the hills
      const S: Tone = [232, 216, 184];
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip ? -s : s, s);
      for (const q of [-0.62, 0.62]) {
        T.block(0, q, 0.13, 0.13, 0, 24, S);
        T.block(0, q, 0.17, 0.17, 24, 26, S);
      }
      T.block(0, 0, 0.12, 0.86, 26, 32, [36, 122, 112]);
      T.path([P(0.12, 0.86, 29), P(0.12, -0.86, 29)], rgb(GOLD), 1.2);
      for (const q of [-0.62, 0.62]) {
        const p = P(0, q, 34.5);
        if (night) T.glow(p[0], p[1], 14, [255, 210, 120], 0.9);
        T.dot(p[0], p[1], 2, "rgb(255,220,140)");
      }
      ctx.restore();
      break;
    }
    case "fly":
      if (!night) break;
      T.glow(x, y, 4, [210, 255, 140], 0.8);
      T.dot(x, y, 0.6, "rgb(240,255,190)");
      break;
  }
}
