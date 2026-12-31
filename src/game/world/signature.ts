/**
 * Signature skyscrapers: eight designs with a shape of their own, offered beside the glass towers of the
 * founding catalogue. Each one takes an idea from a world-famous building of the past that has long been
 * in the public domain (old Babylon, Samarra, Nanjing, Agra...) and turns it into a tower of our isles
 * with our own proportions, colours and name: nothing is copied.
 * Vector drawing in map pixels, so the same code serves the map, the plot window and the picker.
 */
import type { RGB } from "./palette";

export type SignatureId = "gardens" | "spiral" | "pagoda" | "cathedral" | "prow" | "lotus" | "pearl" | "coral";

export interface Signature {
  id: SignatureId;
  /** Design number on the server. Never change or reuse one: residents' towers keep it. */
  design: number;
  name: string;
  /** Main and second colour, for the plan of the plot. */
  glass: RGB;
  frame: RGB;
}

/** Above the numbers of the founding catalogue (TOWER_DESIGNS), below the Harbour Kitchen house and the eras. */
export const SIGNATURE_BASE = 50000;
export const SIGNATURES: Signature[] = [
  { id: "gardens", design: SIGNATURE_BASE + 1, name: "Hanging Gardens", glass: [226, 200, 156], frame: [96, 160, 84] },
  { id: "spiral", design: SIGNATURE_BASE + 2, name: "Nautilus Spiral", glass: [92, 190, 196], frame: [246, 240, 226] },
  { id: "pagoda", design: SIGNATURE_BASE + 3, name: "Jade Pagoda", glass: [244, 240, 228], frame: [52, 146, 118] },
  { id: "cathedral", design: SIGNATURE_BASE + 4, name: "Cathedral of Tides", glass: [226, 216, 196], frame: [92, 166, 148] },
  { id: "prow", design: SIGNATURE_BASE + 5, name: "Harbour Prow", glass: [236, 208, 178], frame: [250, 244, 230] },
  { id: "lotus", design: SIGNATURE_BASE + 6, name: "Lotus Crown", glass: [84, 184, 190], frame: [244, 150, 172] },
  { id: "pearl", design: SIGNATURE_BASE + 7, name: "Pearl Dome", glass: [246, 244, 240], frame: [226, 184, 84] },
  { id: "coral", design: SIGNATURE_BASE + 8, name: "Coral Palace", glass: [232, 124, 104], frame: [255, 240, 224] },
];
export const signatureOf = (design: number): Signature | undefined => SIGNATURES.find((s) => s.design === design);

type Pt = { x: number; y: number };
type UV = readonly [number, number];
type Windows = "none" | "grid" | "bands" | "arch" | "lancet" | "lattice";

export interface SignatureView {
  /** Middle of the footprint on the ground. */
  x: number;
  y: number;
  /** Half sides of the footprint along the two view axes, in tiles, sidewalk already taken off. */
  a: number;
  b: number;
  /** Height of the finished floors in map pixels. */
  height: number;
  night: boolean;
  /** A colour under the light of the hour. */
  tone: (c: RGB, k?: number) => string;
  /** World direction to view direction, so that a tower with a front turns with the map. */
  turn?: (u: number, v: number) => UV;
  /** Building level 0..5: sky gardens up the facade. */
  grade?: number;
}

const HW = 16;
const HH = 8;
const TAU = Math.PI * 2;
const GOLD: RGB = [236, 190, 82];
const LEAF: RGB = [74, 150, 78];
const LEAF2: RGB = [112, 182, 92];
const SQUARE: UV[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
const ring = (n: number, off = 0): UV[] => Array.from({ length: n }, (_, i) => [Math.cos(off + (i * TAU) / n), Math.sin(off + (i * TAU) / n)] as const);
const OCT = ring(8, Math.PI / 8);
const ROUND = ring(20);
/** A square with cut corners. */
const CHAMFER: UV[] = [[1, 0.62], [0.62, 1], [-0.62, 1], [-1, 0.62], [-1, -0.62], [-0.62, -1], [0.62, -1], [1, -0.62]];

/** Draw a signature tower. */
export function drawSignature(ctx: CanvasRenderingContext2D, id: SignatureId, o: SignatureView) {
  const { tone, night, height: H } = o;
  const { a: A, b: B } = o;
  const R = Math.min(A, B);
  const P = (u: number, v: number, z: number): Pt => ({ x: o.x + (u - v) * HW, y: o.y + (u + v) * HH - z });
  /** Tops and ornaments keep in step with a tower that is still low. */
  const S = Math.max(0.42, Math.min(1, H / 150)) * Math.min(1, 0.62 + R * 0.4);
  const LIT = "rgba(255,222,146,0.96)";
  let seed = 7;
  const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 16) / 65536;

  const path = (...p: Pt[]) => {
    ctx.beginPath();
    p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.closePath();
  };
  const fill = (color: string, ...p: Pt[]) => {
    ctx.fillStyle = color;
    path(...p);
    ctx.fill();
  };
  const dot = (p: Pt, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, TAU);
    ctx.fill();
  };
  const line = (color: string, w: number, ...p: Pt[]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.stroke();
  };
  /** Light in the air, never wider than the tower's own strip of the map. */
  const glow = (p: Pt, size: number, rgb: string, k = 0.8) => {
    const r = Math.min(size, (A + B) * HW + 12 - Math.abs(p.x - o.x));
    if (r <= 0) return;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(${rgb},${k})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, TAU);
    ctx.fill();
  };

  interface Body {
    poly: UV[];
    z0: number;
    z1: number;
    /** Half sides at the bottom and at the top. */
    s0: UV;
    s1?: UV;
    at?: UV;
    color: RGB;
    cap?: RGB;
    win?: Windows;
    pane?: RGB;
    trim?: RGB;
    /** Floor to floor distance of the windows. */
    step?: number;
  }
  /** A straight or tapering body of any outline: its faces towards the viewer with windows, then its roof. */
  const body = (d: Body) => {
    const [cu, cv] = d.at ?? [0, 0];
    const s1 = d.s1 ?? d.s0;
    const n = d.poly.length;
    const low = d.poly.map(([u, v]) => P(cu + u * d.s0[0], cv + v * d.s0[1], d.z0));
    const high = d.poly.map(([u, v]) => P(cu + u * s1[0], cv + v * s1[1], d.z1));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      // on screen the outline runs left to right along the faces turned to the viewer
      const [p, q, pt, qt] = low[i].x < low[j].x ? [low[i], low[j], high[i], high[j]] : [low[j], low[i], high[j], high[i]];
      const mu = (d.poly[i][0] + d.poly[j][0]) * d.s0[0];
      const mv = (d.poly[i][1] + d.poly[j][1]) * d.s0[1];
      const du = (d.poly[j][0] - d.poly[i][0]) * d.s0[0];
      const dv = (d.poly[j][1] - d.poly[i][1]) * d.s0[1];
      let [nu, nv] = [dv, -du];
      if (nu * mu + nv * mv < 0) [nu, nv] = [-nu, -nv];
      const len = Math.hypot(nu, nv) || 1;
      if ((nu + nv) / len < 0.02) continue;
      const k = 0.85 + (0.13 * (nv - nu)) / len;
      fill(tone(d.color, k), p, q, qt, pt);
      const at = (s: number, f: number): Pt => {
        const x0 = p.x + (q.x - p.x) * s, y0 = p.y + (q.y - p.y) * s;
        const x1 = pt.x + (qt.x - pt.x) * s, y1 = pt.y + (qt.y - pt.y) * s;
        return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f };
      };
      windows(d, at, q.x - p.x, k);
      // sky gardens, one belt for each building level
      for (let g = 1; g <= (o.grade ?? 0); g++) {
        const f = ((H * g) / ((o.grade ?? 0) + 1) - d.z0) / (d.z1 - d.z0);
        if (f <= 0 || f > 1) continue;
        line(tone(LEAF, k), 2.4, at(0, f), at(1, f));
        if (night) line("rgba(255,220,140,0.9)", 0.7, at(0, f), at(1, f));
      }
    }
    fill(tone(d.cap ?? d.color, 1.04), ...high);
    return high;
  };

  const windows = (d: Body, at: (s: number, f: number) => Pt, wide: number, k: number) => {
    const kind = d.win ?? "none";
    const h = d.z1 - d.z0;
    if (kind === "none" || h < 3 || wide < 1.6) return;
    const pane = tone(d.pane ?? [70, 116, 140], k);
    const trim = tone(d.trim ?? [255, 250, 240], k);
    const light = () => night && rnd() > 0.34;
    if (kind === "bands") {
      const step = d.step ?? 5.2;
      const rows = Math.max(1, Math.round(h / step));
      for (let r = 0; r < rows; r++) {
        const f = (r + 0.5) / rows;
        line(light() ? LIT : pane, step * 0.42, at(0.04, f), at(0.96, f));
      }
      return;
    }
    const gap = kind === "lancet" ? 4.6 : kind === "arch" ? 5.4 : kind === "lattice" ? 3.6 : 3.8;
    const cols = Math.max(1, Math.round(wide / gap));
    const cell = wide / cols;
    const step = d.step ?? (kind === "lancet" ? 17 : kind === "arch" ? 8.4 : 5.6);
    const rows = Math.max(1, Math.round(h / step));
    const tall = h / rows;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const s = (c + 0.5) / cols;
        const half = kind === "lancet" ? 0.27 : kind === "arch" ? 0.3 : 0.26;
        const f0 = (r + 0.16) / rows;
        const f1 = (r + (kind === "grid" ? 0.72 : 0.62)) / rows;
        const [p, q, qt, pt] = [at(s - half / cols, f0), at(s + half / cols, f0), at(s + half / cols, f1), at(s - half / cols, f1)];
        const paint = light() ? LIT : pane;
        ctx.fillStyle = paint;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.lineTo(qt.x, qt.y);
        if (kind !== "grid") {
          // round arches, or pointed ones on the cathedral
          const rise = kind === "lancet" ? tall * 0.24 : cell * 0.42;
          const top = at(s, f1);
          if (kind === "lancet") ctx.lineTo(top.x, top.y - rise);
          else ctx.quadraticCurveTo(top.x, top.y - rise * 1.7, pt.x, pt.y);
        }
        ctx.lineTo(pt.x, pt.y);
        ctx.closePath();
        ctx.fill();
      }
    if (kind === "lancet") {
      // slim buttresses between the windows
      for (let c = 0; c <= cols; c++) line(trim, 0.9, at(Math.min(0.99, Math.max(0.01, c / cols)), 0), at(Math.min(0.99, Math.max(0.01, c / cols)), 1));
    } else if (kind !== "grid") {
      for (let r = 1; r <= rows; r++) line(trim, kind === "lattice" ? 0.9 : 0.7, at(0, (r - 0.02) / rows), at(1, (r - 0.02) / rows));
    }
  };

  /** Bushes and hanging vines along the two front edges of a terrace. */
  const hedge = (s: UV, z: number, size: number, hang: number) => {
    const edges: [UV, UV][] = [[[-s[0], s[1]], [s[0], s[1]]], [[s[0], s[1]], [s[0], -s[1]]]];
    for (const [p, q] of edges) {
      const a = P(p[0], p[1], z), b = P(q[0], q[1], z);
      const n = Math.max(3, Math.round(Math.abs(b.x - a.x) / (size * 1.25)));
      for (let i = 0; i <= n; i++) {
        const x = a.x + ((b.x - a.x) * i) / n, y = a.y + ((b.y - a.y) * i) / n;
        const j = rnd();
        if (hang && j > 0.3) line(tone(j > 0.65 ? LEAF : LEAF2, 0.85), 1.1, { x, y }, { x: x + 0.4, y: y + hang * j });
        dot({ x, y: y - size * 0.3 }, size * (0.55 + j * 0.45), tone(j > 0.5 ? LEAF : LEAF2, 0.8 + j * 0.3));
      }
    }
  };
  const palm = (p: Pt, h: number) => {
    line(tone([140, 104, 70]), 0.9, p, { x: p.x + 0.6, y: p.y - h });
    ctx.strokeStyle = tone(LEAF);
    ctx.lineWidth = 1.1;
    for (const d of [-1, -0.5, 0.5, 1]) {
      ctx.beginPath();
      ctx.moveTo(p.x + 0.6, p.y - h);
      ctx.quadraticCurveTo(p.x + 0.6 + d * h * 0.35, p.y - h * 1.35, p.x + 0.6 + d * h * 0.6, p.y - h * (0.8 + Math.abs(d) * 0.05));
      ctx.stroke();
    }
  };

  /** A round dome that swells over its foot and closes in a point, with a golden finial. */
  const onion = (p: Pt, r: number, h: number, color: RGB, tip = h * 0.3) => {
    const g = ctx.createLinearGradient(p.x - r, 0, p.x + r, 0);
    g.addColorStop(0, tone(color, 0.98));
    g.addColorStop(0.35, tone(color, 1.08));
    g.addColorStop(1, tone(color, 0.7));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(p.x - r * 0.84, p.y);
    ctx.bezierCurveTo(p.x - r * 1.35, p.y - h * 0.42, p.x - r * 0.72, p.y - h * 0.74, p.x, p.y - h);
    ctx.bezierCurveTo(p.x + r * 0.72, p.y - h * 0.74, p.x + r * 1.35, p.y - h * 0.42, p.x + r * 0.84, p.y);
    ctx.quadraticCurveTo(p.x, p.y + r * 0.42, p.x - r * 0.84, p.y);
    ctx.fill();
    line(tone(GOLD), Math.max(0.7, r * 0.09), { x: p.x, y: p.y - h + 0.5 }, { x: p.x, y: p.y - h - tip });
    dot({ x: p.x, y: p.y - h - tip * 0.45 }, Math.max(0.7, r * 0.1), tone(GOLD, 1.1));
  };
  const sq = (k: number): UV => [A * k, B * k];
  const round = (k: number): UV => [R * k, R * k];

  switch (id) {
    /* Terraces of warm stone, green to the last one, with water falling from the top (Babylon). */
    case "gardens": {
      const n = H > 120 ? 7 : H > 60 ? 5 : 3;
      const size = (i: number) => 1 - (0.56 * i) / (n - 1);
      for (let i = 0; i < n; i++) {
        const s = sq(size(i));
        const z0 = (H * i) / n, z1 = (H * (i + 1)) / n;
        body({ poly: SQUARE, z0, z1, s0: s, color: [230, 204, 160], cap: [126, 170, 98], win: "arch", pane: [66, 128, 138], trim: [250, 232, 196], step: H / n / Math.max(1, Math.round(H / n / 9)) });
        // the fall runs down the middle of the left front
        const half = 0.13 * R;
        const top = P(0, s[1], z1);
        const g = ctx.createLinearGradient(0, top.y, 0, top.y + z1 - z0);
        g.addColorStop(0, night ? "rgba(150,226,255,0.95)" : "rgba(236,252,255,0.96)");
        g.addColorStop(1, night ? "rgba(70,160,220,0.8)" : "rgba(130,214,236,0.92)");
        ctx.fillStyle = g;
        path(P(-half, s[1], z1), P(half, s[1], z1), P(half, s[1], z0), P(-half, s[1], z0));
        ctx.fill();
        hedge(s, z1, 2.5 * S + 0.6, 5 * S);
        const foot = P(0, s[1], z0);
        ctx.fillStyle = "rgba(240,252,255,0.85)";
        ctx.beginPath();
        ctx.ellipse(foot.x, foot.y + 0.6, half * HW * 1.5, 1.5, 0, 0, TAU);
        ctx.fill();
        if (i < n - 1) palm(P(s[0] * 0.93, -s[1] * 0.5, z1), 8 * S);
      }
      const t = sq(size(n - 1) * 0.55);
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) palm(P(u * t[0] * 1.4, v * t[1] * 1.4, H), 13 * S);
      body({ poly: OCT, z0: H, z1: H + 9 * S, s0: [t[0] * 0.8, t[1] * 0.8], color: [248, 236, 208], win: "arch", pane: [60, 120, 130] });
      onion(P(0, 0, H + 9 * S), Math.min(t[0], t[1]) * HW * 0.95, 13 * S, GOLD);
      break;
    }

    /* A glass cone with one white promenade winding up to the sky (the spiral minaret of Samarra). */
    case "spiral": {
      const rad = (z: number) => 0.98 - 0.62 * Math.pow(z / H, 0.9);
      const turns = H > 120 ? 6 : H > 60 ? 4 : 2;
      const parts = turns * 3;
      body({ poly: ROUND, z0: 0, z1: Math.min(6, H * 0.12), s0: round(1.02), color: [240, 230, 210], win: "none" });
      for (let i = 0; i < parts; i++) {
        const z0 = (H * i) / parts, z1 = (H * (i + 1)) / parts;
        body({ poly: ROUND, z0, z1, s0: round(rad(z0) * 0.9), s1: round(rad(z1) * 0.9), color: [92, 190, 196], win: "bands", pane: [48, 128, 150], step: 4.6 });
      }
      const m = turns * 40;
      const at = (i: number, lift = 0, out = 1): Pt & { front: number } => {
        const th = (i / 40) * TAU + 0.6;
        const z = (H * i) / m;
        const [u, v] = [Math.cos(th), Math.sin(th)];
        const r = R * rad(z) * out;
        return { ...P(u * r, v * r, z + lift), front: (u + v) / Math.SQRT2 };
      };
      for (let i = 0; i < m; i++) {
        const p = at(i), q = at(i + 1);
        if (p.front < -0.12) continue;
        // the deck, its parapet, and the planted edge
        const w = H / turns;
        const t = Math.min(5.4, w * 0.24);
        fill(tone([250, 244, 230], 0.8 + 0.2 * (1 - (p.x - o.x) / (R * 24) - 0.5)), at(i), at(i + 1), at(i + 1, t), at(i, t));
        fill(tone([214, 200, 176]), at(i, t), at(i + 1, t), at(i + 1, t, 0.88), at(i, t, 0.88));
        if (i % 3 === 0) dot(at(i, t + 0.4), 1.25 * S + 0.3, tone(i % 2 ? LEAF : LEAF2, 0.95));
        if (night && i % 4 === 1) dot(at(i, t * 0.45), 0.8, LIT);
        if (!night) line("rgba(20,70,90,0.22)", 0.8, p, q);
      }
      // the last turn closes like a shell
      const tip = P(0, 0, H);
      onion(tip, R * rad(H) * HW * 1.05, 20 * S, [250, 238, 214], 9 * S);
      ctx.strokeStyle = tone([222, 160, 120]);
      ctx.lineWidth = 0.9;
      for (let j = 1; j < 4; j++) {
        const r = R * rad(H) * HW * (1.08 - j * 0.22);
        ctx.beginPath();
        ctx.moveTo(tip.x - r, tip.y - j * 4 * S);
        ctx.quadraticCurveTo(tip.x, tip.y - j * 4 * S + 3 * S, tip.x + r, tip.y - (j + 0.7) * 4 * S);
        ctx.stroke();
      }
      if (night) glow({ x: tip.x, y: tip.y - 29 * S }, 9, "255,226,150");
      break;
    }

    /* White porcelain storeys under jade roofs with lanterns at the corners (Nanjing, 15th century). */
    case "pagoda": {
      const n = H > 120 ? 9 : H > 60 ? 5 : 3;
      const foot = Math.min(5, H * 0.1);
      body({ poly: OCT, z0: 0, z1: foot, s0: sq(1.04), color: [206, 198, 182], cap: [222, 214, 198] });
      hedge([A * 0.8, B * 0.8], foot, 1.5, 0);
      const each = (H - foot) / n;
      for (let i = 0; i < n; i++) {
        const k = 0.8 - (0.36 * i) / n;
        const z0 = foot + i * each;
        const wall = z0 + each * 0.66;
        body({ poly: OCT, z0, z1: wall, s0: sq(k), color: [246, 242, 230], win: "arch", pane: [196, 84, 66], trim: [226, 186, 96], step: each * 0.66 });
        // the roof swings out over the storey, a gold line along its edge
        const eave = OCT.map(([u, v]) => [u * A * k * 1.3, v * B * k * 1.3] as const);
        const zE = wall - each * 0.05;
        body({ poly: OCT, z0: zE, z1: z0 + each * 1.02, s0: sq(k * 1.28), s1: sq(k * 0.86), color: [52, 146, 118], cap: [44, 122, 100] });
        eave.forEach(([u, v], j) => {
          const [u2, v2] = eave[(j + 1) % eave.length];
          if (u + v + u2 + v2 <= 0.01) return;
          const p = P(u, v, zE + 1.8 * S), q = P(u2, v2, zE + 1.8 * S), c = P((u + u2) / 2, (v + v2) / 2, zE - 1.4 * S);
          ctx.strokeStyle = tone(GOLD);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(c.x, c.y, q.x, q.y);
          ctx.stroke();
        });
        for (const [u, v] of eave) {
          if (u + v < -0.05) continue;
          const p = P(u, v, zE - 1.4 * S);
          if (night) glow(p, 4, "255,120,70", 0.7);
          dot(p, 1 * S + 0.25, night ? "rgba(255,170,90,1)" : tone([214, 70, 54]));
        }
      }
      const k = 0.8 - 0.36;
      const top = P(0, 0, H);
      body({ poly: OCT, z0: H, z1: H + 12 * S, s0: sq(k * 0.9), s1: [0.03, 0.03], color: [60, 158, 128] });
      line(tone(GOLD, 1.05), 1.4, { x: top.x, y: top.y - 11 * S }, { x: top.x, y: top.y - 36 * S });
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = tone(GOLD, 1 - i * 0.03);
        ctx.beginPath();
        ctx.ellipse(top.x, top.y - (14 + i * 3.6) * S, (4.4 - i * 0.7) * S, 1.3 * S, 0, 0, TAU);
        ctx.fill();
      }
      dot({ x: top.x, y: top.y - 36 * S }, 1.7 * S, tone([255, 214, 110], 1.1));
      if (night) glow({ x: top.x, y: top.y - 36 * S }, 9, "255,214,120");
      break;
    }

    /* Pale stone, pointed windows, a rose of coloured glass and copper spires (the medieval cathedrals). */
    case "cathedral": {
      const STONE: RGB = [232, 222, 202];
      const COPPER: RGB = [92, 168, 150];
      const spire = (u: number, v: number, z: number, r: number, h: number) => {
        body({ poly: SQUARE, z0: z, z1: z + h * 0.3, s0: [r, r], at: [u, v], color: STONE, win: h > 16 ? "lancet" : "none", step: h * 0.3 });
        body({ poly: OCT, z0: z + h * 0.3, z1: z + h, s0: [r * 1.1, r * 1.1], s1: [0.012, 0.012], at: [u, v], color: COPPER });
        const t = P(u, v, z + h);
        dot({ x: t.x, y: t.y - 0.6 }, 0.9, tone(GOLD, 1.1));
      };
      const corners = (k: number): UV[] => [[-A * k, -B * k], [-A * k, B * k], [A * k, -B * k], [A * k, B * k]];
      const z1 = H * 0.24, z2 = H * 0.8;
      body({ poly: SQUARE, z0: 0, z1, s0: sq(1), color: STONE, win: "lancet", pane: [60, 96, 140], step: z1 / Math.max(1, Math.round(z1 / 16)) });
      for (const [u, v] of corners(0.9).slice(0, 3)) spire(u, v, z1, 0.09 * R + 0.03, 20 * S);
      body({ poly: SQUARE, z0: z1, z1: z2, s0: sq(0.7), s1: sq(0.66), color: STONE, win: "lancet", pane: [60, 96, 140] });
      spire(corners(0.9)[3][0], corners(0.9)[3][1], z1, 0.09 * R + 0.03, 20 * S);
      // the rose window on both fronts, over the doors
      for (const side of [0, 1]) {
        const s = 0.7;
        const zc = z1 + (z2 - z1) * 0.2;
        const r = 0.34 * R;
        const on = (th: number, k: number): Pt => {
          const w = Math.cos(th) * r * k, h = Math.sin(th) * r * k * 17;
          return side ? P(A * s, w, zc + h) : P(w, B * s, zc + h);
        };
        fill(tone([250, 242, 224], side ? 0.76 : 1), ...Array.from({ length: 20 }, (_, i) => on((i * TAU) / 20, 1.16)));
        const glassy: RGB[] = [[52, 120, 200], [214, 74, 96], [244, 188, 72], [64, 176, 160]];
        for (let i = 0; i < 12; i++) {
          const c = glassy[i % 4];
          fill(night ? `rgb(${c.map((x) => Math.min(255, x + 40)).join(",")})` : tone(c, side ? 0.8 : 1), on(0, 0), on((i * TAU) / 12, 1), on(((i + 1) * TAU) / 12, 1));
        }
        dot(on(0, 0), 1.3 * S, tone(GOLD));
      }
      for (const [u, v] of corners(0.6).slice(0, 3)) spire(u, v, z2, 0.08 * R + 0.03, 26 * S);
      body({ poly: SQUARE, z0: z2, z1: H, s0: sq(0.48), s1: sq(0.46), color: STONE, win: "lancet", pane: [60, 96, 140], step: (H - z2) * 0.98 });
      spire(corners(0.6)[3][0], corners(0.6)[3][1], z2, 0.08 * R + 0.03, 26 * S);
      body({ poly: SQUARE, z0: H, z1: H + 22 * S, s0: sq(0.5), s1: sq(0.12), color: COPPER, cap: STONE });
      for (let i = 1; i < 4; i++) {
        const k = 0.5 - 0.095 * i;
        for (const e of [[-1, 1], [1, 1], [1, -1]]) dot(P(e[0] * A * k, e[1] * B * k, H + 5.5 * i * S), 0.9, tone(GOLD));
      }
      body({ poly: OCT, z0: H + 22 * S, z1: H + 28 * S, s0: sq(0.11), color: STONE });
      body({ poly: OCT, z0: H + 28 * S, z1: H + 50 * S, s0: sq(0.13), s1: [0.01, 0.01], color: COPPER });
      const t = P(0, 0, H + 50 * S);
      dot(t, 1.3, tone(GOLD, 1.1));
      if (night) glow(t, 9, "255,214,140");
      break;
    }

    /* A wedge as sharp as a ship's bow, sailing out of its plot (the steel frames of 1902). */
    case "prow": {
      const turn = o.turn ?? ((u: number, v: number): UV => [u, v]);
      const deck: UV[] = ([[0.97, 0.7], [1, 0.88], [0.88, 1], [0.7, 0.97], [-1, 0.12], [-1, -0.3], [-0.3, -1], [0.12, -1]] as UV[]).map(([u, v]) => turn(u, v));
      const base = Math.min(15, H * 0.16);
      const WALL: RGB = [238, 212, 184];
      body({ poly: deck, z0: 0, z1: base, s0: sq(1), color: [84, 156, 170], win: "arch", pane: [28, 74, 96], trim: [226, 246, 246], step: base });
      body({ poly: deck, z0: base, z1: base + 2, s0: sq(1.04), color: [252, 246, 234] });
      const crown = H - Math.min(13, H * 0.16);
      body({ poly: deck, z0: base + 2, z1: crown, s0: sq(0.97), color: WALL, win: "grid", pane: [62, 110, 132], step: 5.4 });
      for (const f of [0.34, 0.67]) {
        const z = base + (crown - base) * f;
        body({ poly: deck, z0: z, z1: z + 1.8, s0: sq(1.01), color: [250, 240, 222], cap: [250, 240, 222] });
        // the wall goes on above the ledge
        body({ poly: deck, z0: z + 1.8, z1: crown, s0: sq(0.97), color: WALL, win: "grid", pane: [62, 110, 132], step: 5.4 });
      }
      body({ poly: deck, z0: crown, z1: H - 3, s0: sq(0.98), color: [226, 170, 142], win: "arch", pane: [62, 110, 132], step: H - 3 - crown });
      body({ poly: deck, z0: H - 3, z1: H, s0: sq(1.02), s1: sq(1.09), color: [255, 248, 234], cap: [120, 172, 100] });
      // a garden on deck, a mast with two sails
      for (const [u, v] of [[-0.45, -0.45], [-0.6, 0], [0, -0.6], [0.5, 0.42], [0.2, 0.3], [0.35, 0.05]] as UV[]) {
        const [x, y] = turn(u, v);
        palm(P(x * A, y * B, H), 9 * S);
      }
      const [mu, mv] = turn(0, 0);
      const m = P(mu * A, mv * B, H);
      line(tone([130, 92, 62]), 1.5, m, { x: m.x, y: m.y - 44 * S });
      for (const [side, w, h0, h1] of [[1, 19, 6, 40], [-1, 14, 8, 33]] as const) {
        ctx.fillStyle = tone([255, 252, 244], side > 0 ? 0.9 : 1);
        ctx.beginPath();
        ctx.moveTo(m.x + side * 1.2, m.y - h1 * S);
        ctx.quadraticCurveTo(m.x + side * w * 0.95 * S, m.y - (h0 + 13) * S, m.x + side * w * S, m.y - h0 * S);
        ctx.quadraticCurveTo(m.x + side * w * 0.5 * S, m.y - (h0 - 2) * S, m.x + side * 1.2, m.y - (h0 + 1) * S);
        ctx.closePath();
        ctx.fill();
      }
      fill(tone([238, 96, 84]), { x: m.x, y: m.y - 45 * S }, { x: m.x + 9 * S, y: m.y - 42 * S }, { x: m.x, y: m.y - 39 * S });
      if (night) glow({ x: m.x, y: m.y - 44 * S }, 8, "255,214,140");
      break;
    }

    /* A slim glass stem that opens in petals, and a great flower on top (the lotus towers of Angkor). */
    case "lotus": {
      const PETAL: RGB = [246, 158, 180];
      const PALE: RGB = [255, 226, 226];
      /** One ring of petals, the far half or the near half of it. */
      const petals = (near: boolean, z: number, r: number, h: number, open: number, n: number, off = 0, c = PETAL) => {
        const list = Array.from({ length: n }, (_, i) => off + (i * TAU) / n)
          .map((th) => ({ th, f: Math.cos(th) + Math.sin(th) }))
          .filter((x) => (x.f >= 0) === near)
          .sort((x, y) => x.f - y.f);
        const w = (Math.PI / n) * 1.12;
        for (const { th, f } of list) {
          const e = (d: number, k: number, up: number) => P(Math.cos(th + d) * r * k, Math.sin(th + d) * r * k, z + up * h);
          const p = e(-w * 0.55, 1, 0), q = e(w * 0.55, 1, 0), tip = e(0, open, 1);
          const c1 = e(-w * 1.1, 1 + (open - 1) * 0.75, 0.55), c2 = e(w * 1.1, 1 + (open - 1) * 0.75, 0.55);
          const g = ctx.createLinearGradient(0, p.y, 0, tip.y);
          const k = 0.84 + 0.14 * Math.sin(th - Math.PI / 4) + (f >= 0 ? 0.04 : -0.02);
          g.addColorStop(0, tone(PALE, k));
          g.addColorStop(1, tone(c, k));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(c1.x, c1.y, tip.x, tip.y);
          ctx.quadraticCurveTo(c2.x, c2.y, q.x, q.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = night ? "rgba(255,200,220,0.9)" : tone([206, 96, 128], 1);
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
      };
      const pond = Math.min(4, H * 0.1);
      body({ poly: ROUND, z0: 0, z1: pond, s0: round(1.04), color: [240, 232, 214], cap: [84, 190, 206] });
      const stem = (z: number) => 0.6 - 0.16 * Math.sin((Math.PI * z) / H) - 0.06 * (z / H);
      petals(false, pond, R * 0.6, 20 * S + 4, 1.5, 12);
      const parts = H > 120 ? 15 : H > 60 ? 9 : 4;
      const rings = H > 120 ? [0.36, 0.68] : H > 60 ? [0.5] : [];
      const seg = (from: number, to: number) => {
        for (let i = 0; i < parts; i++) {
          const f0 = i / parts, f1 = (i + 1) / parts;
          if (f0 < from - 1e-6 || f0 >= to - 1e-6) continue;
          const [z0, z1] = [pond + (H - pond) * f0, pond + (H - pond) * f1];
          body({ poly: ROUND, z0, z1, s0: round(stem(z0)), s1: round(stem(z1)), color: [92, 190, 196], win: "bands", pane: [46, 128, 148], step: 4.4 });
        }
      };
      let from = 0;
      for (const f of [...rings.map((r) => Math.round(r * parts) / parts), 1]) {
        seg(from, f);
        if (from === 0) petals(true, pond, R * 0.6, 20 * S + 4, 1.5, 12);
        else {
          const z = pond + (H - pond) * from;
          petals(true, z, R * stem(z), 15 * S, 1.55, 12, Math.PI / 12);
        }
        if (f < 1) {
          const z = pond + (H - pond) * f;
          petals(false, z, R * stem(z), 15 * S, 1.55, 12, Math.PI / 12);
        }
        from = f;
      }
      const top = R * stem(H);
      if (night) glow(P(0, 0, H + 18 * S), 34 * S, "255,170,200", 0.55);
      petals(false, H, top, 22 * S, 1.95, 10);
      petals(false, H, top * 0.8, 32 * S, 1.35, 10, Math.PI / 10);
      onion(P(0, 0, H + 3), top * HW * 0.95, 30 * S, [255, 212, 122], 8 * S);
      petals(true, H, top * 0.8, 27 * S, 1.35, 10, Math.PI / 10);
      petals(true, H, top, 18 * S, 1.95, 10);
      break;
    }

    /* White marble with one tall gate on each side, four slim towers and a pearl of a dome (Agra, 1653). */
    case "pearl": {
      const MARBLE: RGB = [250, 248, 242];
      const plinth = Math.min(7, H * 0.13);
      body({ poly: SQUARE, z0: 0, z1: plinth, s0: sq(1.02), color: [240, 232, 218], cap: [150, 206, 212], win: "arch", pane: [96, 150, 160], step: plinth });
      const minaret = (u: number, v: number) => {
        const h = H * 0.7, r = 0.075 * R + 0.03;
        body({ poly: ROUND, z0: plinth, z1: h, s0: [r * 1.25, r * 1.25], s1: [r, r], at: [u * A * 0.9, v * B * 0.9], color: MARBLE });
        for (const f of [0.4, 0.72, 1]) {
          const z = plinth + (h - plinth) * f;
          body({ poly: ROUND, z0: z - 1.6, z1: z, s0: [r * 1.1, r * 1.1], s1: [r * 1.8, r * 1.8], at: [u * A * 0.9, v * B * 0.9], color: GOLD, cap: MARBLE });
        }
        const p = P(u * A * 0.9, v * B * 0.9, h);
        if (night) glow({ x: p.x, y: p.y - 3 }, 6, "255,224,150");
        onion(p, r * HW * 1.5, 7 * S + 1, MARBLE, 4 * S);
      };
      minaret(-1, -1);
      minaret(1, -1);
      minaret(-1, 1);
      const s = 0.68;
      const shoulder = H * 0.88;
      body({ poly: CHAMFER, z0: plinth, z1: shoulder, s0: sq(s), color: MARBLE, cap: [236, 230, 218], win: "none" });
      // on each front: a tall pointed gate of blue glass in a golden frame; the cut corners carry niches
      for (const side of [0, 1]) {
        const on = (w: number, z: number): Pt => (side ? P(A * s, -w * B * s, z) : P(w * A * s, B * s, z));
        const k = side ? 0.74 : 0.98;
        const gate = (half: number, z0: number, z1: number, c: string) => {
          const rise = Math.min((z1 - z0) * 0.3, half * R * 26);
          const [p, q, l, r, t] = [on(-half, z0), on(half, z0), on(-half, z1 - rise), on(half, z1 - rise), on(0, z1)];
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.lineTo(r.x, r.y);
          ctx.quadraticCurveTo(r.x, r.y - rise * 0.65, t.x, t.y);
          ctx.quadraticCurveTo(l.x, l.y - rise * 0.65, l.x, l.y);
          ctx.closePath();
          ctx.fill();
        };
        const span = shoulder - plinth;
        gate(0.44, plinth, plinth + span * 0.95, tone(GOLD, k));
        gate(0.38, plinth, plinth + span * 0.93, tone([72, 152, 186], k));
        const rows = Math.max(2, Math.round(span / 6.5));
        for (let r = 0; r < rows; r++) {
          const z = plinth + (span * 0.68 * (r + 0.5)) / rows;
          line(night && rnd() > 0.35 ? LIT : tone([206, 236, 242], k), 1.3, on(-0.34, z), on(0.34, z));
        }
        line(tone([240, 248, 250], k), 0.8, on(0, plinth), on(0, plinth + span * 0.9));
        const small = Math.max(1, Math.round(span / 17));
        for (let r = 0; r < small; r++)
          for (const w of [-0.53, 0.53]) {
            const z = plinth + (span * 0.95 * (r + 0.15)) / small;
            const c = on(w, z), d = on(w, z + (span * 0.62) / small);
            line(night && rnd() > 0.3 ? LIT : tone([120, 174, 190], k), 1.9, c, d);
          }
      }
      // the four chhatris on the shoulders and the great dome on its drum
      const kiosk = (u: number, v: number) => {
        const r = 0.15 * R;
        body({ poly: OCT, z0: shoulder, z1: shoulder + 5 * S, s0: [r, r], at: [u * A * 0.46, v * B * 0.46], color: MARBLE, win: "arch", pane: [96, 140, 156], step: 5 * S });
        onion(P(u * A * 0.46, v * B * 0.46, shoulder + 5 * S), r * HW * 1.1, 8 * S, MARBLE, 3 * S);
      };
      kiosk(-1, -1);
      kiosk(1, -1);
      kiosk(-1, 1);
      body({ poly: ROUND, z0: shoulder, z1: H, s0: round(0.44), color: MARBLE, cap: MARBLE, win: "arch", pane: [96, 150, 172], trim: GOLD, step: Math.max(5, H - shoulder) });
      const dome = P(0, 0, H);
      if (night) glow({ x: dome.x, y: dome.y - 16 * S }, 34 * S, "190,226,255", 0.45);
      onion(dome, R * 0.46 * HW, 34 * S, [252, 246, 244], 12 * S);
      kiosk(1, 1);
      minaret(1, 1);
      break;
    }

    /* Coral walls like a honeycomb, storey over storey of small arches and white domes (Jaipur, 1799). */
    case "coral": {
      const n = H > 120 ? 6 : H > 60 ? 4 : 2;
      const CORAL: RGB = [236, 130, 108];
      for (let i = 0; i < n; i++) {
        const k = 1 - (0.58 * i) / n;
        const s = sq(k);
        const z0 = (H * i) / n, z1 = (H * (i + 1)) / n;
        body({ poly: SQUARE, z0, z1: z1 - 1.6, s0: s, color: i % 2 ? [240, 144, 118] : CORAL, win: "lattice", pane: [120, 44, 60], trim: [255, 240, 224], step: 7.4 });
        // rounded bays stand out from both fronts
        for (const side of [0, 1]) {
          const count = k > 0.7 && R > 0.7 ? 3 : 2;
          for (let j = 0; j < count; j++) {
            const w = ((j + 0.5) / count) * 2 - 1;
            const r = (0.5 / count) * 0.62 * 2 * (side ? s[1] : s[0]);
            const at: UV = side ? [s[0], -w * s[1]] : [w * s[0], s[1]];
            const q: UV = [Math.min(r, 0.3), Math.min(r, 0.3)];
            const zt = z1 - (z1 - z0) * 0.22;
            body({ poly: OCT, z0: z0 + (z1 - z0) * 0.12, z1: zt, s0: [q[0] * 0.82, q[1] * 0.82], at: [at[0] - (side ? 0.09 : 0), at[1] - (side ? 0 : 0.09)], color: [248, 164, 136], cap: [255, 240, 224], win: "lattice", pane: [112, 44, 62], trim: [255, 244, 230], step: 7.4 });
            onion(P(at[0] - (side ? 0.09 : 0), at[1] - (side ? 0 : 0.09), zt), q[0] * HW * 0.95, 5.4 * S + 1, [255, 244, 230], 2.4 * S);
          }
        }
        body({ poly: SQUARE, z0: z1 - 1.6, z1, s0: sq(k * 1.02), color: [255, 242, 226], cap: [150, 190, 120] });
        if (i < n - 1) for (const [u, v] of [[-1, 1], [1, -1], [1, 1]]) onion(P(u * s[0] * 0.9, v * s[1] * 0.9, z1), 2.6 * S + 0.6, 7 * S, [255, 244, 230], 3 * S);
      }
      const t = 1 - (0.58 * (n - 1)) / n;
      const corners: UV[] = [[-1, -1], [1, -1], [-1, 1]];
      for (const [u, v] of corners) onion(P(u * A * t * 0.76, v * B * t * 0.76, H), 3.4 * S + 0.6, 10 * S, [255, 244, 230], 4 * S);
      body({ poly: OCT, z0: H, z1: H + 11 * S, s0: sq(t * 0.62), color: CORAL, cap: [255, 240, 224], win: "arch", pane: [112, 44, 62], step: 11 * S });
      const top = P(0, 0, H + 11 * S);
      if (night) glow({ x: top.x, y: top.y - 10 * S }, 26 * S, "255,190,140", 0.5);
      onion(top, R * t * 0.6 * HW, 20 * S, GOLD, 9 * S);
      onion(P(A * t * 0.76, B * t * 0.76, H), 3.4 * S + 0.6, 10 * S, [255, 244, 230], 4 * S);
      break;
    }
  }
}
