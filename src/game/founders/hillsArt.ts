/**
 * The sixteen monuments of Expo Hills, drawn with the same brush (kit) as the ten of Expo Park. All are our own
 * drawings after old wonders and old styles, under our own names. Where they stand: hills.ts.
 */
import { kit, type Pt, type Tone } from "./monuments";

export type HillId =
  | "redgate" | "turtle" | "windmill" | "pillar" | "aqueduct" | "bridge" | "pagoda" | "citadel"
  | "noongate" | "columns" | "fivelotus" | "rose" | "gardens" | "greatwall" | "castle" | "colossus";
const HW = 16, HH = 8, R2 = Math.SQRT2;
export const rgb = (c: number[], k = 1, a = 1) => `rgba(${c.map((v) => Math.min(255, Math.max(0, Math.round(v * k)))).join(",")},${a})`;
export const P = (u: number, v: number, z: number): Pt => [(u - v) * HW, (u + v) * HH - z];
const GOLD: Tone = [240, 194, 84], RED: Tone = [206, 58, 42], WHITE: Tone = [246, 241, 230], WOOD: Tone = [120, 72, 46];
const LIT = "rgb(255,214,130)";
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** More tools on top of the game's kit. */
export function tools(ctx: CanvasRenderingContext2D, night: boolean) {
  const k = kit(ctx, night);
  const n = night ? 0.72 : 1;
  /** Hip roof with raised corners over a rectangle a x b at (u,v); the ridge runs along u with half length r. */
  const roof = (u: number, v: number, a: number, b: number, z: number, h: number, c: Tone, o: { r?: number; lip?: number; sag?: number; trim?: Tone } = {}) => {
    const { r = 0, lip = 2.2, sag = 2.4, trim = GOLD } = o;
    const l = P(u - a, v + b, z + lip), f = P(u + a, v + b, z + lip), q = P(u + a, v - b, z + lip);
    const [t1, t2] = [P(u - r, v, z + h), P(u + r, v, z + h)];
    const bk = P(u - a, v - b, z + lip);
    k.poly([l, bk, q, f], rgb(c, 0.35 * n));
    const side = (p1: Pt, p2: Pt, a1: Pt, a2: Pt, s: number) => {
      const m = mix(p1, p2, 0.5); m[1] += lip;
      ctx.fillStyle = rgb(c, s * n);
      ctx.beginPath(); ctx.moveTo(...p1); ctx.quadraticCurveTo(...m, ...p2);
      let e = mix(p2, a2, 0.5); ctx.quadraticCurveTo(e[0], e[1] + sag, ...a2); ctx.lineTo(...a1);
      e = mix(p1, a1, 0.5); ctx.quadraticCurveTo(e[0], e[1] + sag, ...p1); ctx.fill();
      ctx.save(); ctx.clip();
      const N = Math.max(4, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2.2));
      for (let i = 1; i < N; i++) { const s0 = mix(p1, p2, i / N), s1 = mix(a1, a2, i / N); s0[1] += lip * 0.6; const e2 = mix(s0, s1, 0.5); ctx.strokeStyle = rgb(c, s * n * 0.72); ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(...s0); ctx.quadraticCurveTo(e2[0], e2[1] + sag, ...s1); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = rgb(trim, s * (night ? 0.9 : 1)); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(...p1); ctx.quadraticCurveTo(...m, ...p2); ctx.stroke();
    };
    side(l, f, t1, t2, 1.08);
    side(f, q, t2, t2, 0.76);
    if (r) k.path([t1, t2], rgb(trim, n), 1.1);
    for (const e of [l, f, q]) k.dot(e[0], e[1] - 0.3, 0.7, rgb(trim));
    return [l, f, q];
  };
  /** A flat panel on the lit (0) or shaded (1) face: centre s along the face, d the face's distance, width, foot and height. */
  const panel = (side: number, d: number, s: number, w: number, z: number, h: number, fill: string, o: { u?: number; v?: number; arch?: number } = {}) => {
    const { u = 0, v = 0, arch = 0 } = o;
    const q = (t, y) => (side ? P(u + d, v - t, y) : P(u + t, v + d, y));
    ctx.fillStyle = fill; ctx.beginPath();
    ctx.moveTo(...q(s - w, z)); ctx.lineTo(...q(s + w, z)); ctx.lineTo(...q(s + w, z + h - arch));
    if (arch) { const e = q(s, z + h + arch * 0.9); ctx.quadraticCurveTo(e[0], e[1], ...q(s - w, z + h - arch)); } else ctx.lineTo(...q(s - w, z + h));
    ctx.closePath(); ctx.fill();
  };
  const cone = (u: number, v: number, r: number, z0: number, z1: number, c: Tone, sag = 0) => {
    const [x, y] = P(u, v, 0), a = r * HW * R2;
    const g = ctx.createLinearGradient(x - a, 0, x + a, 0);
    g.addColorStop(0, rgb(c, 0.95 * n)); g.addColorStop(0.35, rgb(c, 1.18 * n)); g.addColorStop(1, rgb(c, 0.62 * n));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - z0, a, a / 2, 0, Math.PI, 0, true);
    ctx.quadraticCurveTo(x + a * (0.5 - sag), y - (z0 + z1) / 2, x, y - z1); ctx.quadraticCurveTo(x - a * (0.5 - sag), y - (z0 + z1) / 2, x - a, y - z0); ctx.fill();
  };
  const lantern = (x: number, y: number, s = 1, c: Tone = [232, 58, 44]) => {
    if (night) k.glow(x, y, 7 * s, [255, 150, 70], 0.75);
    k.path([[x, y - 2.6 * s], [x, y - 1.4 * s]], "rgba(60,40,30,0.8)", 0.3);
    k.dot(x, y, 1.35 * s, night ? "rgb(255,176,92)" : rgb(c), 1.6 * s);
    k.path([[x, y + 1.5 * s], [x, y + 2.6 * s]], rgb(GOLD), 0.35 * s);
  };
  const bush = (x: number, y: number, r: number, c: Tone = [92, 152, 78]) => {
    const m = night ? 0.55 : 1;
    k.dot(x, y, r, rgb(c, 0.78 * m), r * 0.8); k.dot(x - r * 0.25, y - r * 0.25, r * 0.68, rgb(c, 1.12 * m), r * 0.52);
  };
  const cloud = (x: number, y: number, w: number, a = 0.8) => {
    const c = night ? [150, 168, 210] : [255, 255, 255];
    for (const [dx, dy, s] of [[-0.55, 0.05, 0.42], [-0.2, -0.05, 0.56], [0.22, -0.02, 0.5], [0.58, 0.07, 0.38], [0, 0.1, 0.75]]) {
      ctx.save(); ctx.translate(x + dx * w, y + dy * w); ctx.scale(1, 0.36);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * w); g.addColorStop(0, rgb(c, 1, a)); g.addColorStop(0.55, rgb(c, 1, a * 0.6)); g.addColorStop(1, rgb(c, 1, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * w, 0, 7); ctx.fill(); ctx.restore();
    }
  };
  return { ...k, n, roof, panel, cone, lantern, bush, cloud, win: night ? LIT : "rgba(74,66,60,0.75)" };
}

export type Tools = ReturnType<typeof tools>;
interface Look { h: number; half: number; draw(ctx: CanvasRenderingContext2D, t: Tools, night: boolean, o: DrawOptions): void; after?(ctx: CanvasRenderingContext2D, t: Tools): void }
export interface DrawOptions { /** The land under the aqueduct at a point of its length, in map pixels from its foot. */ low?: (u: number) => number; /** Light on the ground is already in the picture of the island. */ lit?: boolean }

export const HILL_ART: Record<HillId, Look> = {
  // Red Gate on the Water
  redgate: { h: 52, half: 32, draw(ctx, t, night) {
    const { path, poly, dot, glow, block, drum, n } = t;
    // rings and the red reflection on the sea
    for (const r of [34, 27]) { ctx.strokeStyle = night ? "rgba(255,170,110,0.25)" : "rgba(255,255,255,0.5)"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(0, 2, r, r / 2, 0, 0, 7); ctx.stroke(); }
    if (night) glow(0, 4, 44, [255, 120, 60], 0.45, 0.5);
    for (const u of [-0.85, 0.85]) { const [x, y] = P(u, 0, 0); for (let i = 0; i < 7; i++) path([[x - 3 + (i % 2), y + 3 + i * 3], [x + 3 + (i % 2), y + 3 + i * 3]], rgb(RED, 1, 0.42 - i * 0.055), 1.5); }
    const post = (u, v, r, h) => { drum(r * 1.35, r * 1.35, -1, 2.5, [70, 62, 62], null, u, v); drum(r * 1.12, r, 2.5, h, RED, RED, u, v); };
    for (const u of [-0.85, 0.85]) { post(u, -0.42, 0.055, 20); }
    for (const u of [-0.85, 0.85]) { path([P(u, -0.42, 15), P(u, 0.42, 15)], rgb(RED, 0.8 * n), 1.6); post(u, 0, 0.1, 40); post(u, 0.42, 0.055, 20); }
    const beam = (a, z, h, c, b = 0.06) => block(0, 0, a, b, z, z + h, c);
    beam(1.02, 28, 3.6, RED);
    block(0, 0, 0.09, 0.07, 31, 38, [60, 44, 40]); poly([P(-0.07, 0.08, 32.5), P(0.07, 0.08, 32.5), P(0.07, 0.08, 37), P(-0.07, 0.08, 37)], rgb(GOLD));
    // the two curved beams on top
    const curve = (a, z, th, c, lift) => { const l = P(-a, 0.1, z + lift), r = P(a, 0.1, z + lift), m = P(0, 0.1, z - lift); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(...l); ctx.quadraticCurveTo(...m, ...r); ctx.lineTo(r[0] + 0.8, r[1] - th); ctx.quadraticCurveTo(m[0], m[1] - th, l[0] - 0.8, l[1] - th); ctx.fill(); };
    curve(1.16, 39, 4, rgb(RED, 1.05 * n), 1.6); curve(1.28, 43, 2.6, rgb([52, 50, 60], n * 1.1), 2); curve(1.3, 45.4, 1, rgb([96, 98, 112], n * 1.1), 2);
    if (night) { glow(0, -30, 34, [255, 130, 70], 0.4); t.lantern(...P(-0.42, 0.08, 23), 1.2); t.lantern(...P(0.42, 0.08, 23), 1.2); }
  } },

  // Windmill of the Green Hill
  windmill: { h: 74, half: 30, draw(ctx, t, night) {
    const { drum, cone, path, poly, dot, glow, ground, panel, block, n } = t;
    ground(20);
    drum(0.66, 0.62, 0, 5, [168, 156, 138]);
    for (let i = 0; i < 11; i++) { const p = t.round(0.65, (i + 0.5) / 11, 1.5 + (i % 2) * 1.6); dot(p[0], p[1], 1.3, "rgba(96,84,68,0.45)", 0.8); }
    drum(0.46, 0.33, 5, 42, WHITE);
    for (let i = 0; i <= 16; i++) { const a = t.round(0.62, i / 16, 5), b = t.round(0.62, i / 16, 9); path([a, b], rgb(WOOD, n), 0.6); }
    path(Array.from({ length: 17 }, (_, i) => t.round(0.62, i / 16, 9)), rgb(WOOD, 1.2 * n), 0.9);
    // door, windows
    const door = t.round(0.46, 0.36, 5); ctx.fillStyle = rgb([50, 104, 130], n * 1.1); ctx.beginPath(); ctx.moveTo(door[0] - 3, door[1]); ctx.lineTo(door[0] - 2.8, door[1] - 7); ctx.quadraticCurveTo(door[0], door[1] - 11, door[0] + 2.8, door[1] - 7); ctx.lineTo(door[0] + 3, door[1] + 0.8); ctx.fill();
    for (const [f, z, r] of [[0.68, 14, 0.44], [0.3, 25, 0.4], [0.7, 31, 0.37]]) { const [x, y] = t.round(r, f, z); dot(x, y, 1.5, t.win, 2.2); if (night) glow(x, y, 8, [255, 206, 120], 0.6); }
    drum(0.38, 0.38, 42, 44, WOOD); cone(0, 0, 0.42, 44, 62, [150, 84, 52]); dot(0, -62.4, 1, rgb(GOLD));
    // the sails, turned to the left
    const hub = P(0, 0.42, 45); path([P(0, 0, 47), hub], rgb(WOOD, 0.8 * n), 2.4);
    for (let i = 0; i < 4; i++) {
      const a = 0.42 + (i * Math.PI) / 2;
      const s = (r: number, w: number): Pt => { const du = Math.cos(a) * r - Math.sin(a) * w, dz = Math.sin(a) * r + Math.cos(a) * w; return [hub[0] + du * 0.92, hub[1] + du * 0.42 - dz]; };
      poly([s(7, 0), s(33, 0), s(33, 7.5), s(7, 6)], rgb([250, 240, 214], night ? 0.75 : 1, 0.92));
      for (let r = 7; r <= 33; r += 4.33) path([s(r, 0), s(r, 6 + ((r - 7) / 26) * 1.5)], rgb(WOOD, n), 0.5);
      path([s(7, 3.2), s(33, 3.7)], rgb(WOOD, n), 0.4); path([s(7, 6), s(33, 7.5)], rgb(WOOD, n), 0.6); path([s(0, 0), s(34, 0)], rgb(WOOD, 0.9 * n), 1.3);
    }
    dot(hub[0], hub[1], 2.2, rgb(WOOD, 0.8 * n)); dot(hub[0], hub[1], 1, rgb(GOLD));
    for (const [u, v] of [[-0.35, 0.95], [-0.2, 1.02], [-0.3, 0.86]]) { const [x, y] = P(u, v, 0); dot(x, y - 1.8, 2, rgb([222, 200, 156], n), 2.4); }
  } },

  // Old Stone Aqueduct: spans a gap; ground(u) gives the height of the land under it
  aqueduct: { h: 50, half: 62, draw(ctx, t, night, o) {
    const { poly, path, dot, glow, n, stone } = t; const S: Tone = [206, 184, 146];
    const L = 2.15, N = 6, w = (2 * L) / N, low = o.low || (() => 0);
    const face = (u, z) => P(u, 0.13, z);
    const tier = (z0, z1, cnt, pier, down) => {
      const ww = (2 * L) / cnt;
      for (let i = 0; i < cnt; i++) {
        const a = -L + i * ww, b = a + ww, m = (a + b) / 2, r = ww / 2 - pier;
        // the far side of the arch, seen through the opening
        const g = (u) => (down ? low(u) : z0);
        ctx.fillStyle = stone(S, 0.98); ctx.beginPath();
        ctx.moveTo(...face(a, z1)); ctx.lineTo(...face(b, z1)); ctx.lineTo(...face(b, g(b))); ctx.lineTo(...face(b - pier, g(b - pier)));
        const spring = z1 - 3 - r * 17;
        ctx.lineTo(...face(m + r, spring));
        for (let k = 0; k <= 12; k++) { const q = (k / 12) * Math.PI; ctx.lineTo(...face(m + Math.cos(q) * r, spring + Math.sin(q) * r * 17)); }
        ctx.lineTo(...face(a + pier, g(a + pier))); ctx.lineTo(...face(a, g(a))); ctx.closePath(); ctx.fill();
        // inner side of the pier
        poly([face(a + pier, g(a + pier)), P(a + pier, -0.13, g(a + pier) + 0), P(a + pier, -0.13, spring), face(a + pier, spring)], rgb(S, 0.6 * n));
        ctx.strokeStyle = "rgba(110,88,56,0.5)"; ctx.lineWidth = 0.6; ctx.beginPath();
        for (let k = 0; k <= 12; k++) { const q = (k / 12) * Math.PI; const p = face(m + Math.cos(q) * r * 1.12, spring + Math.sin(q) * r * 1.14 * 17); ctx[k ? "lineTo" : "moveTo"](...p); } ctx.stroke();
        for (let z = g(a) + 4; z < spring; z += 4) path([face(a, z), face(a + pier, z)], "rgba(110,88,56,0.35)", 0.35);
        for (let z = g(b) + 4; z < spring; z += 4) path([face(b - pier, z), face(b, z)], "rgba(110,88,56,0.35)", 0.35);
        if (night) { const c = face(m, spring); glow(c[0], c[1], 11, [255, 190, 100], 0.5); }
      }
      path([face(-L, z1), face(L, z1)], rgb(S, 1.18 * n), 1.1);
    };
    tier(0, 26, 6, 0.1, true); tier(27, 40, 12, 0.055, false);
    // the channel with running water on top
    poly([P(-L, 0.16, 40), P(L, 0.16, 40), P(L, 0.16, 44), P(-L, 0.16, 44)], stone(S, 1.05));
    poly([P(L, 0.16, low(L)), P(L, -0.16, low(L)), P(L, -0.16, 44), P(L, 0.16, 44)], rgb(S, 0.7 * n));
    poly([P(-L, 0.16, 44), P(L, 0.16, 44), P(L, -0.16, 44), P(-L, -0.16, 44)], rgb(S, 1.12 * n));
    poly([P(-L, 0.07, 44), P(L, 0.07, 44), P(L, -0.09, 44), P(-L, -0.09, 44)], night ? "rgb(70,160,196)" : "rgb(120,210,226)");
    for (const u of [-1.7, -0.6, 0.9]) { const [x, y] = P(u, 0.16, 41); dot(x, y, 2.2, rgb([92, 148, 72], n * 0.9), 2.8); dot(x + 1, y + 3, 1.2, rgb([92, 148, 72], n * 0.8), 2.4); }
  } },

  // Turtle Tower of the Lake
  turtle: { h: 50, half: 24, draw(ctx, t, night) {
    const { block, panel, roof, dot, glow, bush, path, n } = t; const S: Tone = [214, 204, 178];
    // its island in the lake
    dot(0, 3, 27, rgb([150, 134, 104], n * 0.8), 12.5); dot(0, 1, 26, rgb([112, 168, 84], night ? 0.5 : 1), 12);
    bush(-17, -2, 5); bush(17, -3, 4.4, [120, 168, 82]); bush(-10, -8, 4);
    const hole = night ? LIT : "rgba(70,60,50,0.85)";
    if (night) glow(0, 2, 40, [255, 200, 110], 0.5, 0.5);
    block(0, 0, 0.66, 0.5, 0, 2.5, [178, 168, 146]);
    block(0, 0, 0.56, 0.4, 2.5, 14, S); for (const s of [-0.34, 0, 0.34]) panel(0, 0.4, s, 0.1, 2.5, 8.6, hole, { arch: 2 }); for (const s of [-0.18, 0.18]) panel(1, 0.56, s, 0.09, 2.5, 8.6, hole, { arch: 2 });
    block(0, 0, 0.6, 0.44, 14, 15.4, S);
    block(0, 0, 0.45, 0.31, 15.4, 25, S); for (const s of [-0.27, 0, 0.27]) panel(0, 0.31, s, 0.08, 16.4, 6.4, hole, { arch: 1.6 }); for (const s of [-0.13, 0.13]) panel(1, 0.45, s, 0.07, 16.4, 6.4, hole, { arch: 1.6 });
    block(0, 0, 0.49, 0.35, 25, 26.2, S);
    block(0, 0, 0.32, 0.22, 26.2, 34, S); panel(0, 0.22, 0, 0.09, 27, 5.6, hole, { arch: 1.6 }); const c = P(0, 0.22, 30); if (night) glow(c[0], c[1], 14, [255, 206, 120], 0.6);
    roof(0, 0, 0.42, 0.32, 33.4, 9, [150, 120, 96], { r: 0.12, trim: [214, 190, 140] });
    dot(0, -44, 1.3, rgb([222, 70, 50], night ? 1 : 1));
    for (const [x, y] of [[-6, -9], [5, -20]]) dot(x, y, 1.6, rgb([110, 146, 82], n, 0.6), 1);
    // the old turtle at the shore
    const [tx, ty] = [-20, 11]; dot(tx, ty, 5, rgb([92, 124, 78], n), 3); dot(tx - 0.6, ty - 1, 3.6, rgb([136, 160, 96], n), 1.9); dot(tx - 5.8, ty - 0.6, 1.5, rgb([150, 168, 104], n), 1.2); path([[tx - 2, ty - 2.4], [tx - 1, ty], [tx + 2, ty + 0.6]], rgb([80, 104, 64], n), 0.4);
  } },

  // Lotus on One Pillar
  pillar: { h: 50, half: 26, draw(ctx, t, night) {
    const { block, panel, roof, drum, dot, glow, path, poly, ground, n } = t;
    ground(28);
    // a square lotus pond with a parapet
    block(0, 0, 1.05, 1.05, 0, 3.4, [196, 180, 150]);
    poly([P(-0.93, 0.93, 3.4), P(0.93, 0.93, 3.4), P(0.93, -0.93, 3.4), P(-0.93, -0.93, 3.4)], night ? "rgb(34,92,108)" : "rgb(86,164,160)");
    for (const [u, v, r, f] of [[-0.6, 0.55, 3, 1], [-0.2, 0.72, 2.4, 0], [0.55, 0.62, 3, 1], [0.7, 0.1, 2.6, 0], [-0.7, -0.1, 2.4, 1], [0.62, -0.5, 2.6, 1], [0.2, 0.42, 2.2, 0]]) { const [x, y] = P(u, v, 3.4); dot(x, y, r, rgb([84, 156, 88], night ? 0.6 : 1), r / 2); if (f) { for (const d of [-1.2, 1.2, 0]) dot(x + d, y - 1.4 - (d ? 0 : 0.6), 1, d ? "rgb(240,146,180)" : "rgb(255,200,218)", 1.6); if (night) glow(x, y - 1, 6, [255, 150, 190], 0.5); } }
    // the pillar, its wooden braces, the shrine like a flower
    drum(0.17, 0.15, 3, 17, [190, 180, 164]);
    for (const [u, v] of [[-0.4, 0.4], [0.4, 0.4], [0.4, -0.4]]) { const a = P(u * 0.3, v * 0.3, 9), b = P(u, v, 18); ctx.strokeStyle = rgb(WOOD, 1.1 * n); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(a[0] + (b[0] - a[0]) * 0.7, a[1], ...b); ctx.stroke(); }
    block(0, 0, 0.5, 0.5, 17.4, 19.4, WOOD);
    block(0, 0, 0.36, 0.36, 19.4, 28, [176, 66, 44]);
    panel(0, 0.36, 0, 0.17, 19.6, 6.6, night ? LIT : "rgb(98,50,34)"); panel(1, 0.36, 0, 0.17, 19.6, 6.6, night ? "rgb(230,170,90)" : "rgb(74,38,28)");
    for (let i = -4; i <= 4; i++) { path([P(i * 0.12, 0.5, 19.4), P(i * 0.12, 0.5, 22)], rgb(RED, n), 0.5); path([P(0.5, i * 0.12, 19.4), P(0.5, i * 0.12, 22)], rgb(RED, 0.75 * n), 0.5); }
    path([P(-0.5, 0.5, 22), P(0.5, 0.5, 22), P(0.5, -0.5, 22)], rgb(RED, 1.1 * n), 0.7);
    const c = roof(0, 0, 0.6, 0.6, 27, 13, [166, 84, 56], { r: 0.16, lip: 3.2 }); c.forEach(([x, y]) => t.lantern(x, y + 4, 0.8));
    dot(0, -42.5, 1.6, rgb(GOLD)); if (night) glow(0, -24, 24, [255, 190, 100], 0.5);
    // stair on the near right
    for (let i = 0; i < 7; i++) block(1.02 - i * 0.085, 0, 0.05, 0.14, 3.4, 3.4 + (i + 1) * 2.2, [204, 190, 162]);
  } },

  // Bridge of a Hundred Lanterns
  bridge: { h: 44, half: 40, draw(ctx, t, night) {
    const { block, panel, roof, poly, path, glow, dot, n, stone } = t; const S: Tone = [198, 172, 146], a = 1.35, b = 0.36;
    if (night) glow(0, 6, 54, [255, 170, 90], 0.55, 0.5);
    // stone piers with arches over the stream
    const f = (u, z) => P(u, b, z);
    ctx.fillStyle = stone(S, 0.96); ctx.beginPath(); ctx.moveTo(...f(-a, -2)); ctx.lineTo(...f(-a, 9)); ctx.lineTo(...f(a, 9)); ctx.lineTo(...f(a, -2));
    for (const m of [0.82, 0, -0.82]) { for (let k = 0; k <= 10; k++) { const q = (k / 10) * Math.PI; ctx.lineTo(...f(m + Math.cos(q) * 0.31, -2 + Math.sin(q) * 8.6)); } } ctx.closePath(); ctx.fill();
    for (const m of [0.82, 0, -0.82]) { ctx.strokeStyle = "rgba(110,80,60,0.6)"; ctx.lineWidth = 0.7; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const q = (k / 10) * Math.PI; const p = f(m + Math.cos(q) * 0.34, -2 + Math.sin(q) * 9.4); ctx[k ? "lineTo" : "moveTo"](...p); } ctx.stroke(); }
    poly([P(a, b, -2), P(a, -b, -2), P(a, -b, 9), P(a, b, 9)], rgb(S, 0.68 * n));
    poly([P(-a, -b, 9), P(a, -b, 9), P(a, b, 9), P(-a, b, 9)], rgb(WOOD, 1.3 * n));
    // the hall: back wall, posts, roof in three parts
    poly([P(-a, -b, 9), P(a, -b, 9), P(a, -b, 24), P(-a, -b, 24)], night ? "rgb(210,120,64)" : "rgb(150,70,50)");
    for (let i = -5; i <= 5; i++) if (i % 2) panel(0, -b, i * 0.24, 0.09, 12, 8, night ? LIT : "rgba(250,226,180,0.8)");
    for (let i = -5; i <= 5; i++) path([P(i * 0.265, b, 9), P(i * 0.265, b, 23)], rgb([168, 54, 40], n), 1.3);
    for (const z of [12, 14.6]) path([P(-a, b, z), P(a, b, z), P(a, -b, z)], rgb([188, 66, 46], n), 0.7);
    for (const v of [b, -b]) path([P(a, v, 9), P(a, v, 23)], rgb([150, 48, 36], n), 1.3);
    roof(-0.92, 0, 0.56, 0.52, 22, 9, [122, 104, 98], { r: 0.34, lip: 2.4 }); roof(0.92, 0, 0.56, 0.52, 22, 9, [122, 104, 98], { r: 0.34, lip: 2.4 }); roof(0, 0, 0.64, 0.56, 25.5, 13, [136, 112, 102], { r: 0.36, lip: 2.8 });
    dot(P(0, 0, 39)[0], P(0, 0, 39)[1], 1.5, rgb(GOLD));
    const cols: Tone[] = [[232, 58, 44], [246, 186, 60], [70, 160, 150], [236, 110, 150], [120, 110, 210]];
    for (let i = 0; i < 12; i++) { const [x, y] = P(-1.32 + i * 0.24, b + 0.1, 19.6 - (i % 2) * 1.6); if (night) glow(x, y, 7, cols[i % 5], 0.7); dot(x, y, 1.5, rgb(cols[i % 5], night ? 1.25 : 1), 1.8); dot(x - 0.4, y - 0.3, 0.6, "rgba(255,244,210,0.85)", 0.9); }
    for (let i = 0; i < 3; i++) { const [x, y] = P(a + 0.06, 0.28 - i * 0.28, 19); if (night) glow(x, y, 7, cols[i], 0.6); dot(x, y, 1.4, rgb(cols[(i + 1) % 5], night ? 1.2 : 0.9), 1.7); }
  } },

  // Pagoda of Nine Winds
  pagoda: { h: 142, half: 24, draw(ctx, t, night) {
    const { block, panel, roof, ground, glow, path, dot, n } = t;
    ground(25);
    block(0, 0, 0.84, 0.84, 0, 3, [196, 186, 166]); block(0, 0, 0.72, 0.72, 3, 6, [214, 204, 182]);
    let z = 6;
    for (let i = 0; i < 9; i++) {
      const w = 0.48 - i * 0.03, h = 8.6 - i * 0.16;
      block(0, 0, w, w, z, z + h, i % 2 ? [240, 226, 200] : [198, 70, 50]);
      for (const s of [-0.55, 0, 0.55]) { panel(0, w, s * w, w * 0.18, z + 1, h - 3, night ? LIT : "rgb(92,52,38)", { arch: 1 }); panel(1, w, s * w, w * 0.18, z + 1, h - 3, night ? "rgb(226,162,84)" : "rgb(70,40,32)", { arch: 1 }); }
      for (const e of [-1, 1]) { path([P(e * w, w, z), P(e * w, w, z + h)], rgb([150, 44, 34], n), 0.9); } path([P(w, -w, z), P(w, -w, z + h)], rgb([120, 36, 28], n), 0.9);
      const c = roof(0, 0, w + 0.23, w + 0.23, z + h - 2, 6.6, [46, 112, 108], { lip: 2.4 });
      c.forEach(([x, y]) => t.lantern(x, y + 3.4, 0.62));
      z += h + 3.3; if (night && i % 2) glow(0, -z + 8, 22, [255, 170, 90], 0.32);
    }
    path([[0, -z + 1], [0, -z - 16]], rgb(GOLD), 1.2); for (let i = 0; i < 6; i++) dot(0, -z - 1 - i * 2.2, 2.6 - i * 0.32, rgb(GOLD, i % 2 ? 0.85 : 1.1), 0.8); dot(0, -z - 16.6, 1.5, rgb(GOLD, 1.15)); if (night) glow(0, -z - 14, 14, [255, 216, 120], 0.8);
  } },

  // Citadel in the Mist
  citadel: { h: 92, half: 58, draw(ctx, t, night) {
    const { block, panel, poly, path, dot, glow, cloud, bush, n } = t; const S: Tone = [188, 180, 162], G: Tone = [124, 176, 84];
    // the sharp green peak behind the city
    const peak = (x, y, w, h) => { const c: Tone = [96, 134, 86]; poly([[x - w, y], [x - w * 0.62, y - h * 0.42], [x - w * 0.3, y - h * 0.72], [x - w * 0.06, y - h], [x + w * 0.14, y - h * 0.9], [x + w * 0.02, y - h * 0.4], [x + w * 0.1, y]], rgb(c, n * 1.05)); poly([[x - w * 0.06, y - h], [x + w * 0.2, y - h * 0.86], [x + w * 0.42, y - h * 0.5], [x + w * 0.9, y], [x + w * 0.1, y], [x + w * 0.02, y - h * 0.4], [x + w * 0.14, y - h * 0.88]], rgb(c, n * 0.68)); for (const [a, b] of [[-0.4, 0.45], [-0.25, 0.3], [0.3, 0.35], [-0.1, 0.65]]) path([[x + a * w, y - b * h], [x + a * w - 2, y - b * h + 9]], "rgba(190,190,176,0.4)", 1.2); };
    peak(16, -24, 27, 68); peak(-20, -22, 17, 34);
    // terraces: stone walls with grass on top
    const T = [[2.0, 1.55, 0], [1.72, 1.3, 6], [1.45, 1.06, 12], [1.18, 0.84, 18], [0.92, 0.62, 24]];
    const wall = (a, b, z) => { block(-0.05, -0.05, a, b, z, z + 6, S, a - 0.03, b - 0.03, G); for (let i = -9; i <= 9; i++) { const u = (i / 9.5) * a - 0.05; path([P(u, b - 0.05, z + 0.4 + (i & 1) * 2.4), P(u, b - 0.06, z + 2.6 + (i & 1) * 2.4)], "rgba(96,88,70,0.4)", 0.4); } path([P(-a, b - 0.05, z + 3), P(a, b - 0.05, z + 3), P(a - 0.05, -b, z + 3)], "rgba(96,88,70,0.35)", 0.4); };
    const house = (u, v, z, w = 0.17, d = 0.13) => {
      block(u, v, w, d, z, z + 5.6, [206, 196, 174]); panel(0, d, -w * 0.35, 0.035, z, 3.6, t.win, { u, v }); panel(0, d, w * 0.4, 0.03, z + 1.8, 2, t.win, { u, v });
      const [l, f, r, tl, tr] = [P(u - w - 0.03, v + d + 0.04, z + 5), P(u + w + 0.03, v + d + 0.04, z + 5), P(u + w + 0.03, v - d - 0.04, z + 5), P(u - w - 0.03, v, z + 10.6), P(u + w + 0.03, v, z + 10.6)];
      poly([P(u + w, v + d, z + 5), P(u + w, v - d, z + 5), P(u + w, v, z + 10)], rgb([206, 196, 174], 0.76 * n)); poly([l, f, tr, tl], rgb([190, 152, 88], 1.05 * n)); path([f, tr, r], rgb([150, 116, 64], n), 0.7);
      if (night) { const [x, y] = P(u, v + d, z + 2); glow(x, y, 8, [255, 196, 104], 0.6); }
    };
    T.forEach(([a, b, z]) => wall(a, b, z));
    T.forEach(([a, b, z], i) => {
      const y = b - 0.2; if (i < 4) { const row = [[-0.72, -0.3, 0.42, 0.74], [-0.66, 0.05, 0.6], [-0.6, -0.12, 0.5], [-0.5, 0.35]][i]; row.forEach((s) => house(s * a, y, z + 6, 0.16, 0.085)); if (i < 2) house(a - 0.2, -0.85 + i * 0.3, z + 6, 0.09, 0.14); house(a - 0.2, -0.25 + i * 0.1, z + 6, 0.09, 0.14); if (row.length) house(a - 0.22, b - 0.2, z + 6, 0.1, 0.1); }
    });
    // the sun temple on top, a round tower and a carved sundial stone
    t.drum(0.24, 0.21, 30, 40, S, S, -0.42, 0.05); { const [x, y] = P(-0.42, 0.29, 33); dot(x, y - 1, 1.2, t.win, 2); }
    house(0.2, 0.06, 30, 0.24, 0.17); block(0.62, 0.25, 0.1, 0.1, 30, 32, S); block(0.62, 0.25, 0.04, 0.04, 32, 37, S);
    // the long stair
    for (let i = 0; i < 15; i++) { const z = i * 2, v = 1.58 - i * 0.066; path([P(0.1, v, z), P(0.32, v, z)], rgb([226, 218, 196], n), 1); }
    cloud(-38, -10, 30, 0.75); cloud(40, -22, 26, 0.7); cloud(6, -52, 26, 0.5);
  } },

  // Imperial Noon Gate
  noongate: { h: 66, half: 60, draw(ctx, t, night) {
    const { block, panel, roof, ground, glow, path, dot, n } = t; const S: Tone = [196, 148, 116], Y: Tone = [232, 176, 58], G: Tone = [84, 142, 92];
    ground(night ? 50 : 36);
    const mini = (u, v, z, w, c) => { for (const [a, b] of [[-w, w], [w, w], [w, -w]]) path([P(u + a * 0.8, v + b * 0.8, z), P(u + a * 0.8, v + b * 0.8, z + 8)], rgb(RED, n), 1); block(u, v, w * 0.55, w * 0.55, z, z + 8, [150, 52, 38]); if (night) { const p = P(u, v, z + 4); glow(p[0], p[1], 12, [255, 190, 100], 0.7); } roof(u, v, w * 1.35, w * 1.35, z + 7, 8, c, { lip: 2.2, trim: [250, 224, 150] }); };
    // the main block, then the two arms reaching towards us
    block(0, -0.35, 1.85, 0.42, 0, 17, S);
    for (const [s, w, h] of [[0, 0.17, 13], [-0.5, 0.13, 11], [0.5, 0.13, 11]]) { panel(0, 0.42, s, w + 0.04, 0, h + 1.4, rgb([226, 200, 160], n), { v: -0.35, arch: 2 }); panel(0, 0.42, s, w, 0, h, night ? LIT : "rgb(84,46,38)", { v: -0.35, arch: 2 }); }
    // the hall of five phoenixes, two storeys
    const hall = (a, b, z, h, m) => { block(0, -0.35, a * 0.86, b * 0.62, z, z + h, night ? [236, 150, 80] : [168, 56, 40]); for (let i = 0; i <= m; i++) { const u = -a + (2 * a * i) / m; path([P(u, -0.35 + b, z), P(u, -0.35 + b, z + h)], rgb(RED, 1.05 * n), 1.1); } for (const v of [-b, 0]) path([P(a, -0.35 + v, z), P(a, -0.35 + v, z + h)], rgb(RED, 0.8 * n), 1.1); path([P(-a, -0.35 + b, z + 2.6), P(a, -0.35 + b, z + 2.6), P(a, -0.35 - b, z + 2.6)], rgb(GOLD, n), 0.5); };
    hall(0.92, 0.32, 17, 9, 8); const c = roof(0, -0.35, 1.14, 0.52, 25, 7, Y, { r: 0.7, lip: 2.8, trim: [252, 230, 160] }); c.forEach(([x, y]) => t.lantern(x, y + 4, 0.9));
    hall(0.66, 0.22, 31, 7, 6); roof(0, -0.35, 0.88, 0.42, 37, 11, Y, { r: 0.52, lip: 3, trim: [252, 230, 160] });
    for (const u of [-0.5, 0.5]) { const [x, y] = P(u, -0.35, 48); path([[x, y], [x - Math.sign(u) * 2, y - 3], [x + Math.sign(u) * 1.6, y - 4.6]], rgb(GOLD), 1); } { const [x, y] = P(0, -0.35, 49.6); dot(x, y, 1.7, "rgb(255,196,80)"); }
    if (night) glow(0, -32, 46, [255, 180, 90], 0.42);
    const arm = (u) => {
      mini(u, -0.35, 17, 0.17, G);
      block(u, 0.42, 0.24, 0.62, 0, 17, S);
      if (u < 0) panel(1, 0.24, -0.05, 0.12, 0, 10, night ? LIT : "rgb(74,40,34)", { u, v: 0.42, arch: 2 });
      for (let i = 0; i < 7; i++) path([P(u + 0.24, -0.15 + i * 0.19, 17), P(u + 0.24, -0.15 + i * 0.19, 19.4)], rgb([224, 190, 150], 0.8 * n), 0.8);
      mini(u, 0.3, 17, 0.14, G); mini(u, 0.84, 17, 0.2, G);
    };
    arm(-1.61); arm(1.61);
    for (const u of [-1.05, 1.05]) { const b = P(u, 0.35, 0); dot(b[0], b[1] - 2, 3.4, rgb([150, 100, 70], n), 2); t.bush(b[0], b[1] - 6, 4); }
    for (const [u, col] of [[-0.98, RED], [0.98, GOLD]] as [number, Tone][]) { const b = P(u, 0.12, 17); path([b, [b[0], b[1] - 17]], rgb([90, 80, 80], n), 0.6); ctx.fillStyle = rgb(col, n * 1.05); ctx.fillRect(b[0], b[1] - 17, 6, 4); }
  } },

  // Temple of White Columns
  columns: { h: 48, half: 46, draw(ctx, t, night) {
    const { block, poly, path, dot, glow, ground, n, stone } = t; const M: Tone = [248, 244, 232], a = 1.3, b = 0.68;
    ground(night ? 42 : 34);
    for (let i = 0; i < 3; i++) block(0, 0, a + 0.3 - i * 0.09, b + 0.3 - i * 0.09, i * 2, i * 2 + 2, [232, 224, 206]);
    block(0, 0, a - 0.24, b - 0.24, 6, 27, night ? [255, 200, 124] : [206, 188, 158]);
    if (night) glow(0, -14, 52, [255, 206, 124], 0.6);
    const col = (u, v) => { t.drum(0.105, 0.085, 6, 25, M, null, u, v); const [x, y] = P(u, v, 0); for (const d of [-1, 0, 1]) path([[x + d, y - 7 + 1], [x + d * 0.8, y - 24.6]], "rgba(120,110,96,0.32)", 0.3); block(u, v, 0.11, 0.11, 25, 26.6, M); };
    for (let i = 0; i < 9; i++) { const u = -a + (2 * a * i) / 8; if (i < 8) col(u, b); }
    for (let i = 0; i < 5; i++) col(a, -b + (2 * b * i) / 4);
    block(0, 0, a + 0.1, b + 0.1, 26.6, 31, M);
    for (let i = 0; i < 17; i++) { const [x, y] = P(-a + (2 * a * i) / 16, b + 0.1, 28.8); ctx.fillStyle = "rgba(74,126,166,0.75)"; ctx.fillRect(x - 0.6, y - 1.4, 1.2, 2.8); } for (let i = 0; i < 9; i++) { const [x, y] = P(a + 0.1, -b + (2 * b * i) / 8, 28.8); ctx.fillStyle = "rgba(54,96,132,0.75)"; ctx.fillRect(x - 0.6, y - 1.4, 1.2, 2.8); }
    // the roof and the pediment with golden figures
    const [l, f, r, t1, t2] = [P(-a - 0.17, b + 0.17, 31), P(a + 0.17, b + 0.17, 31), P(a + 0.17, -b - 0.17, 31), P(-a - 0.17, 0, 43), P(a + 0.17, 0, 43)];
    poly([l, f, t2, t1], rgb([214, 118, 84], 1.05 * n)); for (let i = 1; i < 22; i++) path([mix(l, f, i / 22), mix(t1, t2, i / 22)], rgb([170, 84, 58], n), 0.4);
    poly([f, r, t2], rgb(M, 0.8 * n)); poly([mix(mix(f, r, 0.5), f, 0.8), mix(mix(f, r, 0.5), r, 0.8), mix(mix(f, r, 0.5), t2, 0.8)], "rgba(74,126,166,0.85)");
    for (const [s, h] of [[0.5, 7], [0.38, 5], [0.62, 5], [0.27, 3], [0.73, 3]]) { const p = mix(f, r, s); path([[p[0], p[1] - 1.4], [p[0], p[1] - 1.4 - h]], rgb(GOLD), 1.2); }
    path([l, f, t2, r], rgb(M, 1.05 * n), 1.1); path([t1, t2], rgb(M, 1.05 * n), 1.1); for (const p of [t1, t2, f, l, r]) dot(p[0], p[1] - 1, 1.2, rgb(GOLD));
    
  } },

  // Temple of the Five Lotuses
  fivelotus: { h: 86, half: 56, draw(ctx, t, night) {
    const { block, panel, path, dot, glow, poly, ground, n, stone } = t; const S: Tone = [198, 168, 128];
    // the moat with lotuses
    poly([P(-1.95, 1.95, 0), P(1.95, 1.95, 0), P(1.95, -1.95, 0), P(-1.95, -1.95, 0)], rgb([172, 152, 116], n)); poly([P(-1.86, 1.86, 0), P(1.86, 1.86, 0), P(1.86, -1.86, 0), P(-1.86, -1.86, 0)], night ? "rgb(36,92,120)" : "rgb(98,180,190)");
    poly([P(-1.5, 1.5, 0), P(1.5, 1.5, 0), P(1.5, -1.5, 0), P(-1.5, -1.5, 0)], rgb([128, 172, 88], night ? 0.5 : 1));
    for (const [u, v] of [[-1.2, 1.7], [-0.6, 1.66], [0.8, 1.7], [1.3, 1.68], [1.7, 1], [1.68, 0.5], [1.7, -0.7], [1.66, -1.2]]) { const [x, y] = P(u, v, 0); dot(x, y, 2.4, rgb([84, 156, 88], n), 1.2); dot(x, y - 1.2, 1.2, "rgb(244,150,184)", 1.4); if (night) glow(x, y, 6, [255, 150, 190], 0.5); }
    const tower = (u, v, z, r, h) => { const N = 9; for (let i = 0; i < N; i++) { const q = i / N, prof = (x) => r * Math.sqrt(Math.max(0, 1 - Math.pow(x, 1.9))) * (1 - 0.12 * x) + 0.015; const zz = z + h * q; t.drum(prof(q) * 1.04, prof(q) * 1.08, zz, zz + 1, S, S, u, v); t.drum(prof(q), prof(q + 0.7 / N), zz + 1, zz + h / N, S, S, u, v); for (let k = 0; k < 7; k++) { const p = t.round(prof(q) * 1.06, (k + 0.5) / 7, zz + 1); const [cx, cy] = P(u, v, 0); poly([[cx + p[0] - 0.9, cy + p[1]], [cx + p[0] + 0.9, cy + p[1]], [cx + p[0], cy + p[1] - 2.4]], rgb(S, (1.15 - k * 0.07) * n)); } } const [x, y] = P(u, v, z + h); path([[x, y + 1], [x, y - 4]], rgb(GOLD), 1); dot(x, y - 4, 1, rgb(GOLD, 1.1)); if (night) glow(x, y + h * 0.5, h * 0.55, [255, 190, 100], 0.4); };
    const gallery = (a, z, h, m) => { block(0, 0, a, a, z, z + h, S); const hole = night ? LIT : "rgba(76,56,40,0.8)"; for (let i = 0; i < m; i++) { const s = -a + (2 * a * (i + 0.5)) / m; if (Math.abs(s) < 0.2) continue; panel(0, a, s, a / m * 0.5, z + 1, h - 3, hole); panel(1, a, s, a / m * 0.5, z + 1, h - 3, hole); } block(0, 0, a + 0.05, a + 0.05, z + h, z + h + 1.4, S, a - 0.02, a - 0.02); };
    gallery(1.32, 0, 8, 15); gallery(0.98, 9, 8, 11);
    // four corner towers around the great one, far ones first
    tower(-0.72, -0.72, 18.4, 0.24, 26); tower(-0.74, 0.74, 18.4, 0.24, 26); tower(0.74, -0.74, 18.4, 0.24, 26);
    block(0, 0, 0.52, 0.52, 18.4, 28, S); panel(0, 0.52, 0, 0.12, 19, 7, t.win, { arch: 1.5 }); panel(1, 0.52, 0, 0.12, 19, 7, t.win, { arch: 1.5 }); tower(0, 0, 28, 0.36, 44); tower(0.74, 0.74, 18.4, 0.24, 26);
    // the stone way over the moat, with gates
    for (const side of [0, 1]) { const q = (s, d, z) => (side ? P(d, s, z) : P(s, d, z)); poly([q(-0.15, 1.3, 1), q(0.15, 1.3, 1), q(0.15, 2.1, 1), q(-0.15, 2.1, 1)], rgb([222, 200, 160], (side ? 0.92 : 1.05) * n)); if (side) block(1.36, 0, 0.12, 0.2, 0, 12, S); else block(0, 1.36, 0.2, 0.12, 0, 12, S); panel(side, 1.48, 0, 0.09, 0, 8.4, night ? LIT : "rgb(74,54,40)", { arch: 1.5 }); const a = q(-0.24, 1.48, 12), b = q(0.24, 1.48, 12), c = q(0, 1.48, 18); poly([a, b, c], rgb(S, (side ? 0.9 : 1.2) * n)); }
  } },

  // Rose Rock Gate
  rose: { h: 84, half: 50, draw(ctx, t, night) {
    const { poly, path, dot, glow, n } = t; const R: Tone = [222, 138, 112];
    t.ground(42);
    // the rock: a cliff face to the left, broken shoulders, the shaded flank to the right
    const f = (s, z) => P(s, 0.5, z);
    poly([P(-1.7, 0.5, 0), P(-1.62, 0.3, 40), P(-1.3, 0, 64), P(-0.8, -0.1, 76), P(-0.2, -0.2, 86), P(0.5, -0.2, 90), P(1.1, -0.2, 78), P(1.5, 0.1, 74), P(1.55, 0.5, 0)], rgb(R, 0.92 * n));
    poly([P(1.55, 0.5, 0), P(1.5, 0.3, 70), P(1.1, -0.2, 78), P(1.5, -0.8, 62), P(1.75, -1.1, 34), P(1.95, -1.2, 0)], rgb(R, 0.6 * n));
    poly([P(0.5, -0.2, 90), P(1.1, -0.2, 78), P(1.5, 0.25, 72), P(1, 0.4, 76), P(0.2, 0.4, 80)], rgb([240, 170, 136], n));
    ctx.save(); ctx.beginPath(); [P(-1.7, 0.5, 0), P(-1.62, 0.3, 40), P(-1.3, 0, 64), P(-0.8, -0.1, 76), P(-0.2, 0, 82), P(0.5, 0.3, 80), P(1.1, 0.4, 76), P(1.5, 0.3, 71), P(1.55, 0.5, 0)].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.clip();
    for (let i = 0; i < 13; i++) { const z = 6 + i * 5.6; ctx.strokeStyle = i % 3 ? "rgba(168,84,72,0.32)" : "rgba(255,214,180,0.42)"; ctx.lineWidth = i % 3 ? 0.9 : 1.6; ctx.beginPath(); const e = 1.6 - Math.max(0, z - 40) * 0.018; for (let k = 0; k <= 14; k++) { const s = -e + (k / 14) * (e + 1.5); const p = f(s, z + Math.sin(k * 0.9 + i) * 1.4); ctx[k ? "lineTo" : "moveTo"](...p); } ctx.stroke(); }
    ctx.restore();
    for (let i = 0; i < 8; i++) path([P(1.56 + i * 0.04, 0.4 - i * 0.19, 4), P(1.5 + i * 0.03, 0.3 - i * 0.16, 62 - i * 5)], "rgba(110,48,44,0.3)", 1);
    // the carved front in its deep niche
    const c: Tone = [240, 172, 144];
    poly([f(-0.95, 0), f(0.95, 0), f(0.95, 66), f(-0.95, 66)], rgb(R, 0.62 * n)); poly([f(-0.88, 0), f(0.95, 0), f(0.95, 64), f(-0.88, 64)], rgb(c, 0.94 * n));
    if (night) { const g = f(0, 14); glow(g[0], g[1], 54, [255, 170, 90], 0.75); }
    const pil = (s, z0, z1, w = 0.05) => { poly([f(s - w, z0), f(s + w, z0), f(s + w, z1), f(s - w, z1)], rgb([255, 206, 178], n)); poly([f(s + w * 0.3, z0), f(s + w, z0), f(s + w, z1), f(s + w * 0.3, z1)], rgb(R, 0.8 * n)); poly([f(s - w * 1.6, z1), f(s + w * 1.6, z1), f(s + w * 1.6, z1 + 1.5), f(s - w * 1.6, z1 + 1.5)], rgb([255, 216, 188], n)); };
    for (const s of [-0.68, 0.68]) { poly([f(s - 0.13, 5), f(s + 0.13, 5), f(s + 0.13, 20), f(s - 0.13, 20)], rgb(R, 0.66 * n)); }
    poly([f(-0.17, 2), f(0.17, 2), f(0.17, 22), f(-0.17, 22)], night ? LIT : "rgb(92,42,40)");
    for (const s of [-0.84, -0.5, -0.27, 0.27, 0.5, 0.84]) pil(s, 2, 25);
    poly([f(-0.94, 26.5), f(0.94, 26.5), f(0.94, 30), f(-0.94, 30)], rgb([252, 196, 166], n)); poly([f(-0.5, 30), f(0.5, 30), f(0, 38)], rgb([252, 200, 170], n)); poly([f(-0.34, 31), f(0.34, 31), f(0, 36)], rgb(R, 0.78 * n));
    for (const s of [-0.84, -0.52, 0.52, 0.84]) pil(s, 32, 48, 0.045);
    for (const s of [-1, 1]) { poly([f(s * 0.94, 49.5), f(s * 0.42, 49.5), f(s * 0.42, 57), f(s * 0.94, 51.5)], rgb([252, 196, 166], n)); poly([f(s * 0.76, 34), f(s * 0.6, 34), f(s * 0.6, 45), f(s * 0.76, 45)], rgb(R, 0.62 * n)); }
    // the round temple in the middle with its urn
    { const o = f(0, 0); ctx.save(); ctx.translate(o[0], o[1]); t.drum(0.2, 0.2, 38, 49, c); for (const x of [-4, 0, 4]) path([[x, -38 + 2], [x, -48 + 2]], rgb([255, 214, 186], n), 1.2); dot(-2, -41, 1.1, t.win, 2.6); dot(2, -41, 1.1, t.win, 2.6); t.drum(0.24, 0.24, 49, 50.6, c); t.cone(0, 0, 0.24, 50.6, 59, [236, 160, 130]); dot(0, -61, 2, rgb([252, 200, 170], n), 2.4); dot(0, -64, 0.9, rgb([252, 200, 170], n)); ctx.restore(); }
    for (let i = 0; i < 3; i++) poly([P(-0.95 - i * 0.05, 0.62 + i * 0.09, 0), P(0.95 + i * 0.05, 0.62 + i * 0.09, 0), P(0.95 + i * 0.05, 0.5 + i * 0.09, 1.6 - i * 0.5), P(-0.95 - i * 0.05, 0.5 + i * 0.09, 1.6 - i * 0.5)], rgb([250, 204, 174], (1 - i * 0.06) * n));
    for (const [s, z] of [[-1.3, 52], [1.05, 77], [0.1, 83]]) { const p = f(s, z); t.bush(p[0], p[1], 4); }
    for (const s of [-1.25, 1.2]) { const p = P(s, 0.9, 0); if (night) glow(p[0], p[1] - 6, 14, [255, 170, 80], 0.9); path([p, [p[0], p[1] - 5]], rgb([120, 80, 60], n), 1.4); dot(p[0], p[1] - 6.6, 1.5, "rgb(255,170,70)", 2.2); }
  } },

  // Hanging Gardens
  gardens: { h: 84, half: 58, draw(ctx, t, night) {
    const { block, panel, path, dot, glow, bush, poly, ground, n } = t; const S: Tone = [220, 186, 140];
    ground(night ? 50 : 44);
    const T = [[1.75, 0, 13], [1.38, 13, 13], [1.02, 26, 12], [0.68, 38, 11], [0.36, 49, 9]];
    const greens: Tone[] = [[84, 146, 74], [112, 170, 78], [64, 126, 76], [140, 178, 84]], bloom = ["rgb(240,130,166)", "rgb(250,206,96)", "rgb(196,130,220)", "rgb(255,236,236)"];
    T.forEach(([a, z, h], i) => {
      block(0, 0, a, a, z, z + h, S, a, a, [120, 172, 86]);
      const m = 9 - i * 2 + (i > 3 ? 1 : 0); for (let k = 0; k < m; k++) { const s = -a + (2 * a * (k + 0.5)) / m; for (const side of [0, 1]) { panel(side, a, s, (a / m) * 0.62, z + 1, h - 4, night ? (side ? "rgb(226,162,84)" : LIT) : side ? "rgb(104,72,54)" : "rgb(132,92,66)", { arch: 2 }); } }
      path([P(-a, a, z + h - 1.4), P(a, a, z + h - 1.4), P(a, -a, z + h - 1.4)], "rgb(60,140,170)", 1.1); path([P(-a, a, z + h), P(a, a, z + h), P(a, -a, z + h)], rgb([250, 224, 184], n), 0.9);
      // plants along the edge, trailing down the walls
      const q = Math.round(a * 11); const items = [];
      for (let k = 0; k <= q; k++) for (const side of [0, 1]) { const s = a - (2 * a * k) / q; const p = side ? P(a - 0.07, s, z + h) : P(-s, a - 0.07, z + h); items.push([p, k * 7 + side * 3 + i * 5]); }
      items.sort((x, y) => x[0][1] - y[0][1]).forEach(([p, r]) => { const c = greens[r % 4], L = 3 + ((r * 5) % 7); if (r % 3) { path([[p[0], p[1]], [p[0] + (r % 2 ? 0.6 : -0.6), p[1] + L]], rgb(c, 0.9 * n), 1.7); dot(p[0], p[1] + L, 1.1, rgb(c, n)); } bush(p[0], p[1] - 1.4, 2.6 + (r % 3) * 0.7, c); if (r % 2) dot(p[0] + 0.8, p[1] - 2.4, 0.8, bloom[r % 4]); });
      if (i < 4) { const b = T[i + 1][0]; const m2 = (a + b) / 2; for (const [u, v] of [[-m2 * 0.75, m2], [m2 * 0.1, m2], [m2, m2 * 0.75], [m2, -m2 * 0.35]]) { const [x, y] = P(u, v, z + h); path([[x, y], [x, y - 7]], rgb(WOOD, n), 1); for (let k = 0; k < 7; k++) { const g = -Math.PI * (k / 6); path([[x, y - 7], [x + Math.cos(g) * 3, y - 8.4 + Math.sin(g) * 1.6], [x + Math.cos(g) * 5.2, y - 6 + Math.sin(g) * 1.6]], rgb([78, 146, 72], n), 1.1); } } }
    });
    bush(-3, -60, 5); bush(3.4, -61, 5.4, greens[1]); bush(0, -65, 5.6, greens[0]);
    // the waterfalls: from tier to tier on both near sides
    const W = night ? [150, 214, 240] : [214, 246, 252];
    for (const side of [0, 1]) T.slice().reverse().forEach(([a, z, h]) => { const s = side ? 0.42 : 0.4; const q = (d, y, w) => (side ? P(d, s * a + w, y) : P(-s * a + w, d, y)); poly([q(a + 0.02, z + h + 0.5, -0.1), q(a + 0.02, z + h + 0.5, 0.1), q(a + 0.06, z, 0.13), q(a + 0.06, z, -0.13)], rgb(W, side ? 0.88 : 1, 0.95)); for (const w of [-0.05, 0.02, 0.07]) path([q(a + 0.03, z + h, w), q(a + 0.07, z, w)], "rgba(110,190,216,0.7)", 0.5); const p = q(a + 0.08, z, 0); dot(p[0], p[1], 4.2, "rgba(255,255,255,0.7)", 1.8); if (night) glow(p[0], p[1] - h / 2, 11, [120, 210, 255], 0.4); });
  } },

  // Great Wall of the Hills: one of its watch towers; the wall itself runs along the ridge (hillsThings.ts)
  greatwall: { h: 34, half: 14, draw(ctx, t, night) {
    const { block, panel, n, path, glow } = t; const S: Tone = [190, 172, 142];
    block(0, 0, 0.34, 0.34, -10, 17, S, 0.3, 0.3); for (const s of [-0.13, 0.13]) for (const side of [0, 1]) panel(side, 0.315, s, 0.045, 9, 4.6, night ? LIT : "rgb(80,64,52)", { arch: 1 });
    for (let z = -6; z < 16; z += 3) { path([P(-0.33, 0.33, z), P(0.33, 0.33, z), P(0.33, -0.33, z)], "rgba(110,90,62,0.3)", 0.35); }
    block(0, 0, 0.35, 0.35, 17, 19, S); for (let i = -2; i <= 2; i++) { block(i * 0.155, 0.32, 0.045, 0.04, 19, 21.6, S); block(0.32, -i * 0.155, 0.04, 0.045, 19, 21.6, S); }
    block(0, 0, 0.19, 0.19, 19, 25, [170, 74, 50]); t.roof(0, 0, 0.3, 0.3, 24.6, 7.6, [98, 104, 100], { r: 0.08 }); if (night) glow(0, -20, 18, [255, 190, 100], 0.7);
  } },

  // Castle above the Clouds
  castle: { h: 128, half: 50, draw(ctx, t, night) {
    const { block, drum, cone, panel, poly, path, dot, glow, cloud, n } = t; const W: Tone = [246, 240, 228], B: Tone = [70, 104, 156], K: Tone = [142, 136, 130];
    // the crag
    poly([[-46, 2], [-40, -9], [-30, -17], [30, -17], [42, -8], [46, 2], [30, 14], [14, 9], [2, 22], [-14, 12], [-30, 14]], rgb(K, 0.85 * n)); poly([[2, 22], [14, 9], [30, 14], [46, 2], [42, -8], [30, -17], [6, 0]], rgb(K, 0.62 * n)); poly([[-40, -9], [-30, -17], [30, -17], [42, -8], [6, 7], [-20, 3]], rgb([128, 166, 92], night ? 0.55 : 1));
    for (const [a, b, c, d] of [[-34, -2, -30, 10], [-18, 4, -14, 11], [-4, 8, 0, 18], [18, 2, 16, 8], [32, -3, 31, 9]]) path([[a, b], [c, d]], "rgba(60,56,60,0.35)", 1);
    const Z = 6;
    const win = (u, v, r, z, f = 0.35) => { const p = t.round(r, f, z); const [cx, cy] = P(u, v, 0); dot(cx + p[0], cy + p[1], 0.85, t.win, 1.7); };
    const tower = (u, v, r, z0, z1, roofH) => { drum(r, r * 0.95, z0, z1, W, W, u, v); for (let z = z0 + 10; z < z1 - 3; z += 10) { win(u, v, r, z); win(u, v, r, z + 4, 0.62); } drum(r * 1.2, r * 1.25, z1, z1 + 3, W, W, u, v); cone(u, v, r * 1.38, z1 + 3, z1 + 3 + roofH, B, 0.05); const [x, y] = P(u, v, z1 + 3 + roofH); path([[x, y + 1], [x, y - 5]], rgb(GOLD), 0.6); poly([[x, y - 5], [x + 5, y - 3.6], [x, y - 2.2]], "rgb(214,62,66)"); if (night) glow(x, y + roofH + 6, 14, [255, 200, 110], 0.4); };
    const wing = (u, v, a, b, z0, z1, h, alongU = true) => {
      block(u, v, a, b, z0, z1, W); const N = Math.round(a * 9), M = Math.round(b * 9);
      for (let z = z0 + 5; z < z1 - 3; z += 7.4) { for (let i = 0; i < N; i++) panel(0, b, -a + (2 * a * (i + 0.5)) / N, 0.035, z, 3.6, t.win, { u, v, arch: 0.8 }); for (let i = 0; i < M; i++) panel(1, a, -b + (2 * b * (i + 0.5)) / M, 0.035, z, 3.6, t.win, { u, v, arch: 0.8 }); }
      if (alongU) { poly([P(u + a, v + b, z1), P(u + a, v - b, z1), P(u + a, v, z1 + h)], rgb(W, 0.76 * n)); poly([P(u - a - 0.03, v + b + 0.04, z1 - 0.6), P(u + a + 0.03, v + b + 0.04, z1 - 0.6), P(u + a + 0.03, v, z1 + h), P(u - a - 0.03, v, z1 + h)], rgb(B, 1.12 * n)); path([P(u - a, v, z1 + h), P(u + a, v, z1 + h)], rgb(GOLD, n), 0.7); }
      else { poly([P(u - a, v + b, z1), P(u + a, v + b, z1), P(u, v + b, z1 + h)], rgb(W, n)); poly([P(u + a + 0.04, v + b + 0.03, z1 - 0.6), P(u + a + 0.04, v - b, z1 - 0.6), P(u, v - b, z1 + h), P(u, v + b + 0.03, z1 + h)], rgb(B, 0.76 * n)); path([P(u, v - b, z1 + h), P(u, v + b, z1 + h)], rgb(GOLD, n), 0.7); }
    };
    tower(-0.72, -0.5, 0.17, Z, 72, 22); tower(0.42, -0.72, 0.2, Z, 84, 27);
    wing(-0.05, -0.34, 0.74, 0.27, Z, 46, 17); tower(-0.86, 0.06, 0.14, Z, 50, 18); tower(0.78, -0.42, 0.15, Z, 56, 19);
    wing(-0.36, 0.14, 0.22, 0.34, Z, 34, 13, false); tower(0.08, -0.02, 0.12, Z, 60, 18);
    wing(0.56, 0.18, 0.18, 0.34, Z, 27, 11, false);
    // the gatehouse and the near wall
    block(0.05, 0.66, 0.98, 0.07, Z - 5, Z + 9, W); for (let i = -7; i <= 7; i++) block(0.05 + i * 0.13, 0.7, 0.035, 0.03, Z + 9, Z + 11, W); block(0.98, 0.1, 0.07, 0.56, Z - 5, Z + 9, W); for (let i = -4; i <= 4; i++) block(1.02, 0.1 + i * 0.13, 0.03, 0.035, Z + 9, Z + 11, W);
    tower(-0.93, 0.66, 0.13, Z - 6, 24, 13); block(0.05, 0.7, 0.2, 0.12, Z - 6, 24, [226, 150, 118]); panel(0, 0.12, 0, 0.1, Z - 5, 13, night ? LIT : "rgb(84,56,44)", { u: 0.05, v: 0.7, arch: 2.4 }); t.roof(0.05, 0.7, 0.25, 0.17, 23.4, 9, B, { lip: 0.4, sag: 0, r: 0.08 }); tower(0.98, 0.66, 0.15, Z - 6, 28, 15);
    if (night) glow(0, -40, 60, [255, 204, 124], 0.3);
  }, after(ctx, t) { t.cloud(-34, 9, 34, 0.9); t.cloud(36, 6, 36, 0.9); t.cloud(0, 22, 38, 0.85); t.cloud(-52, -14, 22, 0.6); t.cloud(56, -26, 20, 0.55); } },

  // Colossus of the Harbour
  colossus: { h: 150, half: 26, draw(ctx, t, night) {
    const { block, drum, path, poly, dot, glow, ground, panel, n } = t; const Z: Tone = [186, 122, 66];
    ground(26);
    drum(0.86, 0.82, 0, 5, [206, 196, 176]); drum(0.66, 0.62, 5, 17, [226, 216, 196]); drum(0.7, 0.7, 17, 19, [240, 232, 212]);
    { const p = t.round(0.65, 0.4, 8); path([[p[0] - 5, p[1] + 1], [p[0] + 6, p[1] + 1.6]], rgb(GOLD, n), 3.4); }
    const m = night ? 0.86 : 1; const g = ctx.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, rgb(Z, 0.92 * m)); g.addColorStop(0.35, rgb(Z, 1.32 * m)); g.addColorStop(0.62, rgb(Z, 0.98 * m)); g.addColorStop(1, rgb(Z, 0.56 * m));
    const D = rgb(Z, 0.46 * m), H = rgb([255, 214, 150], m, 0.75);
    const shape = (d, f) => { ctx.fillStyle = f; ctx.fill(new Path2D(d)); };
    // cloak behind
    shape("M-9 -98 C-17 -84 -19 -54 -17 -27 C-10 -21 9 -21 15 -26 C18 -52 15 -84 9 -98 Z", rgb([70, 128, 116], 0.8 * m)); for (const x of [-13, -9, 11, 13.6]) path([[x * 0.75, -88], [x, -27]], rgb([44, 92, 88], m), 0.7);
    // legs with greaves, one forward
    shape("M2 -56 L10 -56 C11 -44 8.6 -40 9 -34 C9.4 -28 8 -24 8.4 -20 L12 -18.4 L3 -18.4 C4 -28 2 -36 2.6 -42 Z", rgb(Z, 0.74 * m)); shape("M-10 -56 L-0.6 -56 C-0.6 -44 -2.6 -40 -2.6 -34 C-2.4 -28 -4 -22 -3.4 -18 L-4 -15.6 L-13.4 -15.6 L-9.6 -19 C-10.4 -28 -9 -34 -9.6 -40 Z", g);
    for (const [x, y] of [[-6.2, -37], [6.2, -37]]) dot(x, y, 2.5, rgb(GOLD, m * 0.95), 2);
    // tunic of strips and belt
    shape("M-10.6 -66 C-13 -56 -12.4 -50 -12 -46 C-6 -43 6 -43 12 -46.6 C12.4 -52 12 -58 9.6 -66 Z", g); for (let i = -4; i <= 4; i++) path([[i * 2.2, -64], [i * 2.7, -45.4 + Math.abs(i) * 0.2]], D, 0.7); shape("M-10.4 -68.6 C-4 -65.6 4 -65.6 9.8 -68.6 L10 -65 C4 -62 -4 -62 -10.8 -65 Z", rgb(GOLD, m));
    // chest
    shape("M-9.6 -68 C-10.4 -78 -13.6 -86 -13 -95 C-9 -100 -4 -101 0 -101 C4 -101 9 -100 12.6 -95.6 C13 -86 9.6 -78 9.4 -68 C4 -65 -4 -65 -9.6 -68 Z", g); path([[-0.4, -97], [-0.4, -71]], D, 0.6); ctx.strokeStyle = D; ctx.lineWidth = 0.7; ctx.stroke(new Path2D("M-9.6 -87 C-7 -83.6 -3 -83.6 -0.6 -86.4 C3 -83.6 7 -83.6 9.4 -87 M-6 -77 H5.4 M-6 -73 H5.4"));
    shape("M-12.6 -96 C-6 -92 4 -84 9.6 -72 L9.6 -76 C6 -86 -2 -95 -8 -99 Z", rgb([92, 156, 138], m)); dot(-10.6, -96, 2, rgb(GOLD, m));
    // the lowered arm with a long oar, the sign of the harbour
    path([[21, -17], [17.4, -112]], rgb([128, 88, 52], m), 1.7); shape("M19 -36 L23.6 -36.4 L24.6 -15 L18.6 -15 Z", rgb([150, 104, 60], m)); shape("M9 -98 C14 -98 16.4 -94 16.6 -88 C17 -80 18.8 -74 20.4 -67 L17 -65 C14 -71 11.8 -79 11 -86 Z", rgb(Z, 0.7 * m)); dot(19, -65.6, 2.5, rgb(Z, 0.86 * m));
    // the raised arm with the bowl of fire
    shape("M-13 -94 C-14 -100 -18 -108 -20 -116 L-18.4 -129 L-14.4 -128.6 L-14.6 -116 C-12 -108 -7 -102 -5 -98 Z", g); path([[-17, -115.6], [-15, -105]], H, 0.7); dot(-16.4, -130, 2.5, rgb(Z, 1.2 * m));
    // neck, head, beard, a crown of the sun
    shape("M-3 -100 H3 V-107 H-3 Z", rgb(Z, 0.72 * m)); for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.06 + (i / 8) * 0.88); poly([[Math.cos(a - 0.12) * 6, -112 + Math.sin(a - 0.12) * 6], [Math.cos(a) * 14, -112 + Math.sin(a) * 14], [Math.cos(a + 0.12) * 6, -112 + Math.sin(a + 0.12) * 6]], rgb(GOLD, m * (i % 2 ? 0.88 : 1.1))); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -111, 5.4, 6.8, 0, 0, 7); ctx.fill(); shape("M-5.6 -112 C-6 -119 -3 -121 0 -121 C3.6 -121 6 -118.6 5.6 -112 C4.4 -115.6 -3 -117 -5.6 -112 Z", rgb(Z, 0.66 * m)); shape("M-5 -109 C-4 -106.6 2 -106.6 5 -109 C5 -104 2 -101.4 -0.4 -101.4 C-3 -101.4 -5 -104.6 -5 -109 Z", rgb(Z, 0.72 * m)); dot(-2.3, -111.6, 0.8, night ? LIT : D, 0.6); dot(1.7, -111.6, 0.8, night ? LIT : D, 0.6); path([[-0.3, -112], [-0.7, -109.2]], D, 0.6); path([[-5.4, -114.6], [5.4, -114.6]], rgb(GOLD, m), 1.2);
    // bowl and flame
    shape("M-23 -137 C-22 -131 -11 -131 -10 -137 Z", rgb(GOLD, m)); dot(-16.5, -137, 6.5, rgb(GOLD, 0.8 * m), 1.7); glow(-16.5, -143, night ? 44 : 17, [255, 160, 60], night ? 0.95 : 0.6); shape("M-21.6 -137 C-23 -144 -18 -146 -17 -153 C-13 -148 -10 -144 -11.6 -137 Z", "rgb(255,146,48)"); shape("M-19.4 -137 C-20 -142 -17 -143 -16.6 -147.4 C-14 -144 -13 -141 -13.8 -137 Z", "rgb(255,230,136)");
    path([[-8, -94], [-9.4, -84]], H, 0.9); path([[-8.6, -52], [-8, -46]], H, 0.8); path([[-8, -34], [-8, -24]], H, 0.8);
  } },
};
/** Draws a monument whose foot stands at (px, py). `flip`: its long side runs the other way, when the map is turned. */
export function drawHill(ctx: CanvasRenderingContext2D, id: HillId, px: number, py: number, night: boolean, zoom = 1, o: DrawOptions = {}, flip = false) {
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(flip ? -zoom : zoom, zoom);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const t = tools(ctx, night);
  if (night && o.lit) {
    const { glow } = t;
    t.ground = () => {};
    t.glow = (x, y, r, c, a, flat = 1) => {
      if (flat === 1) glow(x, y, r, c, a);
    };
  }
  HILL_ART[id].draw(ctx, t, night, o);
  HILL_ART[id].after?.(ctx, t);
  ctx.restore();
}
