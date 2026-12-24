/**
 * The three steles of the founders on the First Light plaza (Alexander, 2026-12-23: Egypt, Washington and Rome)
 * and the French arch of the first friends, sold beside the sets.
 * Every founder set has its own stele, and the names of its owners are carved on it: tap one to read them.
 * Vector drawing in map pixels, so the same code serves the map and the big picture on the card.
 */
export type SteleId = "rome" | "egypt" | "washington" | "arch";

export interface Stele {
  id: SteleId;
  /** Offset from the tower tile, in world tiles. */
  dx: number;
  dy: number;
  /** Height in map pixels, for taps and pictures. */
  height: number;
  /** Half width for taps, in map pixels (14 when left out). */
  half?: number;
}

export const STELES: Stele[] = [
  { id: "rome", dx: 1.5, dy: 4, height: 104 },
  { id: "egypt", dx: -1.5, dy: 4, height: 104 },
  { id: "washington", dx: 4, dy: 1.5, height: 124 },
  { id: "arch", dx: 3.4, dy: -3.9, height: 56, half: 20 },
];

export interface FounderName { name: string; handle: string | null; tier?: number; n?: number | null }
/** Whose names a stele carries: a higher set holds everything of the lower ones. */
export const namesOn = (id: SteleId, people: FounderName[], friends: FounderName[]): FounderName[] => {
  if (id === "arch") return friends;
  if (id === "egypt") return people.filter((p) => (p.tier ?? 0) >= 2).sort((a, b) => (a.n ?? 999) - (b.n ?? 999));
  return people.filter((p) => (p.tier ?? 0) >= (id === "rome" ? 1 : 3));
};

/** The names as the signpost at the stele shows them, oldest first. */
export const plateNames = (id: SteleId, people: FounderName[], friends: FounderName[]) =>
  namesOn(id, people, friends).map((x) => (id === "egypt" && x.n ? `#${x.n} ${x.name}` : x.name));

type Pt = [number, number];
type Tone = [number, number, number];
/** Half a tile on screen: the map's isometric grid. */
const HW = 16;
const HH = 8;

const rgb = (c: Tone, k = 1, a = 1) => `rgba(${c.map((v) => Math.min(255, Math.round(v * k))).join(",")},${a})`;

export const steleHit = (s: Stele, wx: number, wy: number, px: number, py: number) => Math.abs(wx - px) < (s.half ?? 14) && wy < py + 9 && wy > py - s.height - 4;

/** Draws a stele whose foot stands at (px, py). */
export function drawStele(ctx: CanvasRenderingContext2D, id: SteleId, px: number, py: number, night: boolean, selected = false) {
  ctx.save();
  ctx.translate(px, py);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const P = (u: number, v: number, z: number): Pt => [(u - v) * HW, (u + v) * HH - z];
  const poly = (pts: Pt[], fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
  };
  const path = (pts: Pt[], stroke: string, w: number) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.stroke();
  };
  const glow = (x: number, y: number, r: number, c: Tone, a: number, flat = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, flat);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, rgb(c, 1, a));
    g.addColorStop(0.45, rgb(c, 1, a * 0.35));
    g.addColorStop(1, rgb(c, 1, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  const dim = night ? 0.62 : 1;
  /** Stone lit from the ground at night: warm at the foot, fading upwards. */
  const stone = (c: Tone, k: number) => {
    if (!night) return rgb(c, k);
    const g = ctx.createLinearGradient(0, 0, 0, -115);
    g.addColorStop(0, rgb([c[0] * 1.08, c[1] * 0.98, c[2] * 0.82], k * 1.02));
    g.addColorStop(1, rgb(c, k * 0.62));
    return g;
  };
  /** A square block or a tapering shaft: half width w0 at height z0, w1 at z1. */
  const shaft = (w0: number, w1: number, z0: number, z1: number, c: Tone, top?: Tone) => {
    poly([P(-w0, w0, z0), P(w0, w0, z0), P(w1, w1, z1), P(-w1, w1, z1)], stone(c, 1));
    poly([P(w0, w0, z0), P(w0, -w0, z0), P(w1, -w1, z1), P(w1, w1, z1)], stone(c, 0.76));
    if (w1 > 0) poly([P(-w1, -w1, z1), P(w1, -w1, z1), P(w1, w1, z1), P(-w1, w1, z1)], rgb(top ?? c, 1.08 * dim));
  };
  /** A point on a visible face of a shaft: s runs -1..1 across the face, t runs 0..1 up it. */
  const on = (side: 0 | 1, s: number, t: number, w0: number, w1: number, z0: number, z1: number): Pt => {
    const w = w0 + (w1 - w0) * t;
    const z = z0 + (z1 - z0) * t;
    return side === 0 ? P(s * w, w, z) : P(w, -s * w, z);
  };
  /** The shadow by day, the pool of light by night. */
  const ground = (r: number) => {
    if (night) return glow(0, 1, r * 2.1, [255, 206, 120], 0.55, 0.5);
    ctx.fillStyle = "rgba(20,28,52,0.2)";
    ctx.beginPath();
    ctx.ellipse(5, 2.6, r * 1.15, r * 0.5, 0.18, 0, Math.PI * 2);
    ctx.fill();
  };
  const GOLD: Tone = [240, 194, 84];

  if (id === "arch") {
    // a triumphal arch in the manner of Paris: one great vault, a lower one across it, reliefs on the piers, the tricolour inside
    const LIME: Tone = [236, 222, 192];
    const A = 0.8;
    const B = 0.4;
    const [Z0, Z1] = [3, 50];
    const ink = (a: number) => (night ? `rgba(92,58,26,${a})` : `rgba(120,98,66,${a})`);
    const pale = (a: number) => (night ? `rgba(255,226,164,${a})` : `rgba(255,250,234,${a})`);
    /** A block of half sizes a (along the wide side) and b, from z0 to z1. */
    const slab = (a: number, b: number, z0: number, z1: number, c: Tone, k = 1) => {
      poly([P(-a, b, z0), P(a, b, z0), P(a, b, z1), P(-a, b, z1)], stone(c, k));
      poly([P(a, b, z0), P(a, -b, z0), P(a, -b, z1), P(a, b, z1)], stone(c, 0.76 * k));
      poly([P(-a, -b, z1), P(a, -b, z1), P(a, b, z1), P(-a, b, z1)], rgb(c, 1.08 * dim * k));
    };
    /** A point of the wide face (0) or the narrow face (1): s runs -1..1 across, z is the height. */
    const F = (side: 0 | 1, s: number, z: number, back = 0): Pt => (side === 0 ? P(s * A, B - back, z) : P(A - back, -s * B, z));
    /** The outline of a vault: half width w across the face, springing at spring, crown at crown. */
    const vault = (side: 0 | 1, w: number, spring: number, crown: number, back = 0): Pt[] => {
      const out: Pt[] = [F(side, -w, Z0, back)];
      for (let i = 0; i <= 16; i++) {
        const t = Math.PI * (1 - i / 16);
        out.push(F(side, Math.cos(t) * w, spring + Math.sin(t) * (crown - spring), back));
      }
      out.push(F(side, w, Z0, back));
      return out;
    };
    const trace = (pts: Pt[]) => {
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
    };
    if (night) glow(0, 1, 46, [255, 206, 120], 0.5, 0.5);
    else {
      ctx.fillStyle = "rgba(20,28,52,0.2)";
      ctx.beginPath();
      trace([P(-A - 0.05, -B, 0), P(A + 0.34, -B - 0.12, 0), P(A + 0.34, B + 0.02, 0), P(A, B + 0.08, 0), P(-A - 0.05, B + 0.08, 0)]);
      ctx.fill();
    }
    slab(A + 0.12, B + 0.12, 0, 1.5, LIME, 0.92);
    slab(A + 0.05, B + 0.05, 1.5, Z0, LIME, 0.97);
    const great = vault(0, 0.36, 21, 31);
    const far = vault(0, 0.36, 21, 31, 2 * B);
    // inside the great vault: the far wall of the passage, open to whatever stands behind
    ctx.save();
    ctx.beginPath();
    trace(great);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(-60, -80, 120, 100);
    trace(far);
    const inside = ctx.createLinearGradient(0, -34, 0, 2);
    inside.addColorStop(0, night ? "rgb(214,150,74)" : "rgb(140,120,90)");
    inside.addColorStop(1, night ? "rgb(250,196,110)" : "rgb(186,166,130)");
    ctx.fillStyle = inside;
    ctx.fill("evenodd");
    // the floor of the passage
    poly([P(-0.36 * A, B, Z0), P(0.36 * A, B, Z0), P(0.36 * A, -B, Z0), P(-0.36 * A, -B, Z0)], night ? "rgba(255,210,130,0.9)" : "rgb(206,190,156)");
    // coffers of the vault
    for (let k = 1; k < 5; k++) path(vault(0, 0.36, 21, 31, (2 * B * k) / 5).slice(1, 12), ink(0.4), 0.35);
    ctx.restore();
    // the wide face with its opening
    ctx.beginPath();
    trace([F(0, -1, Z0), F(0, 1, Z0), F(0, 1, Z1 - 4), F(0, -1, Z1 - 4)]);
    trace(great);
    ctx.fillStyle = stone(LIME, 1);
    ctx.fill("evenodd");
    // the narrow face, its smaller vault in shade
    poly([F(1, -1, Z0), F(1, 1, Z0), F(1, 1, Z1 - 4), F(1, -1, Z1 - 4)], stone(LIME, 0.76));
    const low = vault(1, 0.4, 15, 20);
    const deep = ctx.createLinearGradient(0, -24, 0, 0);
    deep.addColorStop(0, night ? "rgb(120,74,34)" : "rgb(96,82,64)");
    deep.addColorStop(1, night ? "rgb(214,150,74)" : "rgb(132,114,88)");
    poly(low, deep);
    // the arch rings, their keystones and the lines the vaults spring from
    path(great.slice(1, -1), pale(0.9), 1);
    path(vault(0, 0.41, 21, 32.6).slice(1, -1), ink(0.5), 0.35);
    path(low.slice(1, -1), pale(0.55), 0.7);
    for (const side of [0, 1] as const) for (const [z, w] of [[21, 0.4], [33.6, 0]] as const) {
      if (side === 1 && z === 21) continue;
      for (const sign of [-1, 1]) {
        path([F(side, sign * w, z), F(side, sign, z)], pale(side ? 0.5 : 0.85), 0.9);
        path([F(side, sign * w, z - 0.9), F(side, sign, z - 0.9)], ink(0.45), 0.35);
      }
    }
    // winged figures over the vault
    for (const sign of [-1, 1]) {
      const [x, y] = F(0, sign * 0.36, 29.4);
      const wing = -sign;
      ctx.fillStyle = pale(0.85);
      ctx.beginPath();
      ctx.moveTo(x + wing * 2.6, y - 1.6); ctx.quadraticCurveTo(x, y - 2.6, x - wing * 2.2, y - 1.2);
      ctx.quadraticCurveTo(x - wing * 1.2, y + 0.4, x - wing * 0.6, y + 2.2); ctx.quadraticCurveTo(x + wing * 0.6, y, x + wing * 2.6, y - 1.6);
      ctx.fill();
      path([[x - wing * 1.8, y - 1], [x + wing * 1.6, y - 1.3]], ink(0.4), 0.3);
    }
    /** A group of figures in high relief on a pier: s is its middle across the face. */
    const group = (side: 0 | 1, s: number, z: number, r: number) => {
      const [x, y] = F(side, s, z);
      const slope = side === 0 ? 0.5 : -0.5;
      const light = pale(side ? 0.6 : 0.95);
      const dark = ink(side ? 0.6 : 0.5);
      for (const [dx, h, lean] of [[-2.3, 7.4, 0.4], [2.2, 7, -0.4], [-0.2, 10.6, 0.1]] as const) {
        const bx = x + dx * r;
        const by = y + dx * r * slope;
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.ellipse(bx + 0.5, by - h * 0.36 * r, 1.5 * r, h * 0.42 * r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.moveTo(bx - 1.3 * r, by); ctx.quadraticCurveTo(bx - 1.2 * r, by - h * 0.5 * r, bx + (lean - 0.6) * r, by - h * 0.78 * r);
        ctx.lineTo(bx + (lean + 0.6) * r, by - h * 0.78 * r); ctx.quadraticCurveTo(bx + 1.3 * r, by - h * 0.4 * r, bx + 1.2 * r, by + 1.1 * r * slope);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bx + lean * r, by - h * 0.86 * r, 0.75 * r, 0, Math.PI * 2);
        ctx.fill();
        path([[bx - 0.3 * r, by - 0.6], [bx + (lean - 0.1) * r, by - h * 0.6 * r]], dark, 0.35);
      }
      // the wings above the middle figure
      path([[x - 2.6 * r, y - 10.6 * r], [x - 0.4 * r, y - 8.2 * r], [x + 2.1 * r, y - 11.2 * r]], light, 0.8 * r);
    };
    for (const sign of [-1, 1]) {
      // pedestal, relief, and the framed panel above it
      const s = sign * 0.69;
      poly([F(0, s - 0.25, Z0), F(0, s + 0.25, Z0), F(0, s + 0.25, 7), F(0, s - 0.25, 7)], stone(LIME, 1.06));
      path([F(0, s - 0.25, 7), F(0, s + 0.25, 7)], pale(0.9), 0.6);
      group(0, s, 7, 0.86);
      const panel = [F(0, s - 0.2, 24), F(0, s + 0.2, 24), F(0, s + 0.2, 31), F(0, s - 0.2, 31)];
      poly(panel, ink(0.16));
      path([...panel, panel[0]], ink(0.5), 0.4);
      for (let k = 0; k < 4; k++) {
        const [x, y] = F(0, s - 0.14 + k * 0.095, 25.4);
        path([[x, y], [x, y - 2.6 - (k % 2)]], pale(0.9), 0.75);
      }
    }
    for (let k = 0; k < 4; k++) path([F(1, -0.62, 30.8 - k * 1.9), F(1, 0.62, 30.8 - k * 1.9)], ink(0.4), 0.35);
    // the frieze: a long procession of small figures
    for (const side of [0, 1] as const) {
      const count = side ? 11 : 22;
      poly([F(side, -1, 34), F(side, 1, 34), F(side, 1, 38.4), F(side, -1, 38.4)], ink(side ? 0.3 : 0.2));
      for (let k = 0; k < count; k++) {
        const [x, y] = F(side, -0.94 + (1.88 * k) / (count - 1), 34.4);
        const h = 2 + ((k * 7) % 3) * 0.35;
        path([[x, y], [x + (k % 2 ? 0.25 : -0.2), y - h]], pale(side ? 0.6 : 0.92), 0.6);
        ctx.fillStyle = pale(side ? 0.6 : 0.92);
        ctx.beginPath();
        ctx.arc(x + (k % 2 ? 0.25 : -0.2), y - h - 0.55, 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    slab(A + 0.07, B + 0.07, 38.6, 40.4, LIME, 1.04);
    for (let k = 0; k <= 26; k++) path([[P(-A - 0.07 + ((2 * A + 0.14) * k) / 26, B + 0.07, 38.6)[0], P(-A - 0.07 + ((2 * A + 0.14) * k) / 26, B + 0.07, 38.6)[1]], P(-A - 0.07 + ((2 * A + 0.14) * k) / 26, B + 0.07, 39.4)], ink(0.4), 0.3);
    // the attic with its row of shields: here the names are carved
    slab(A * 0.97, B * 0.95, 40.4, 47.6, LIME, 1);
    const Q = (side: 0 | 1, s: number, z: number): Pt => (side === 0 ? P(s * A * 0.97, B * 0.95, z) : P(A * 0.97, -s * B * 0.95, z));
    for (const side of [0, 1] as const) {
      const count = side ? 4 : 8;
      for (let k = 0; k < count; k++) {
        const s = -0.86 + (1.72 * k) / (count - 1);
        const [x, y] = Q(side, s, 44);
        ctx.fillStyle = rgb(GOLD, (side ? 0.74 : 1) * (night ? 0.95 : 1));
        ctx.beginPath();
        ctx.ellipse(x, y, 1.05, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        path([[x - 0.45, y + (side ? 0.2 : -0.2)], [x + 0.45, y + (side ? -0.2 : 0.2)]], ink(0.75), 0.35);
        if (k < count - 1) {
          const m = s + 0.86 / (count - 1);
          path([Q(side, m, 41.6), Q(side, m, 46.4)], ink(0.35), 0.4);
        }
      }
    }
    slab(A + 0.03, B + 0.03, 47.6, 49, LIME, 1.04);
    slab(A - 0.06, B - 0.05, 49, Z1, LIME, 0.96);
    // the tricolour under the vault
    const top = 29.4;
    const cloth: [number, number, string][] = [[-0.17, -0.057, night ? "#2f56b4" : "#2350b0"], [-0.057, 0.057, night ? "#f4e6cf" : "#fbfaf5"], [0.057, 0.17, night ? "#cf3a3a" : "#d8323c"]];
    for (const [a, b, fill] of cloth) {
      const [x0, y0] = F(0, a, top);
      const [x1, y1] = F(0, b, top);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      ctx.bezierCurveTo(x1 + 0.5, y1 + 5, x1 - 0.5, y1 + 9, x1 + 0.2, y1 + 14);
      ctx.lineTo(x0 + 0.2, y0 + 14);
      ctx.bezierCurveTo(x0 - 0.5, y0 + 9, x0 + 0.5, y0 + 5, x0, y0);
      ctx.fill();
    }
    path([F(0, -0.2, top), F(0, 0.2, top)], rgb(GOLD, night ? 0.9 : 0.85), 0.6);
    if (night) for (const sign of [-1, 1]) {
      const [x, y] = F(0, sign * 0.69, 2);
      glow(x, y, 13, [255, 214, 130], 0.4);
    }
  } else if (id === "egypt") {
    // rose granite obelisk with carved columns of signs, royal rings in lapis and gold, and a gilded point
    const ROSE: Tone = [218, 158, 116];
    const SAND: Tone = [226, 198, 148];
    const cut = night ? "rgba(84,40,22,0.75)" : "rgba(116,60,34,0.8)";
    ground(17);
    shaft(0.6, 0.6, 0, 2.4, SAND);
    shaft(0.47, 0.47, 2.4, 5, SAND);
    shaft(0.35, 0.32, 5, 14, SAND);
    // the band of lotus around the pedestal
    for (const side of [0, 1] as const) for (let k = -2; k <= 2; k++) {
      const [x, y] = on(side, k * 0.38, 0.42, 0.35, 0.32, 5, 14);
      path([[x, y + 2], [x, y - 1]], rgb([44, 92, 150], dim + 0.1), 0.45);
      path([[x - 1, y - 1.6], [x, y - 0.4], [x + 1, y - 1.6]], rgb([44, 92, 150], dim + 0.1), 0.45);
    }
    shaft(0.37, 0.37, 14, 15.4, GOLD);
    const [w0, w1, z0, z1] = [0.225, 0.145, 15.4, 88];
    shaft(w0, w1, z0, z1, ROSE);
    /** Signs of a simple alphabet of pictures: sun, water, reed, ankh, eye, bird, hill, house. */
    const sign = (k: number, x: number, y: number, r: number, lean: number) => {
      ctx.save();
      ctx.transform(1, lean, 0, 1, x, y);
      ctx.strokeStyle = cut;
      ctx.lineWidth = r * 0.3;
      ctx.beginPath();
      switch (k % 8) {
        case 0: ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.moveTo(r * 0.12, 0); ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2); break;
        case 1: for (const d of [-0.45, 0.35]) { ctx.moveTo(-r, d * r); for (let i = 1; i <= 6; i++) ctx.lineTo(-r + (i * r) / 3, d * r + (i % 2 ? -0.35 : 0) * r); } break;
        case 2: ctx.moveTo(0, r); ctx.lineTo(0, -r * 0.3); ctx.quadraticCurveTo(r * 0.7, -r * 0.6, r * 0.15, -r); ctx.quadraticCurveTo(-r * 0.4, -r * 0.6, 0, -r * 0.3); break;
        case 3: ctx.ellipse(0, -r * 0.5, r * 0.36, r * 0.48, 0, 0, Math.PI * 2); ctx.moveTo(-r * 0.65, r * 0.12); ctx.lineTo(r * 0.65, r * 0.12); ctx.moveTo(0, 0); ctx.lineTo(0, r); break;
        case 4: ctx.ellipse(0, 0, r * 0.95, r * 0.42, 0, 0, Math.PI * 2); ctx.moveTo(r * 0.24, 0); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.moveTo(-r * 0.1, r * 0.45); ctx.lineTo(-r * 0.35, r); break;
        case 5: ctx.moveTo(-r, r * 0.1); ctx.quadraticCurveTo(-r * 0.2, r * 0.7, r * 0.45, -r * 0.2); ctx.lineTo(r * 0.5, -r * 0.8); ctx.lineTo(r * 0.95, -r * 0.6); ctx.moveTo(0, r * 0.35); ctx.lineTo(0, r); break;
        case 6: ctx.moveTo(-r, r * 0.6); ctx.quadraticCurveTo(-r * 0.5, -r * 0.9, 0, r * 0.1); ctx.quadraticCurveTo(r * 0.5, -r * 0.9, r, r * 0.6); ctx.closePath(); break;
        default: ctx.moveTo(-r * 0.3, r * 0.6); ctx.lineTo(-r * 0.85, r * 0.6); ctx.lineTo(-r * 0.85, -r * 0.6); ctx.lineTo(r * 0.85, -r * 0.6); ctx.lineTo(r * 0.85, r * 0.6); ctx.lineTo(r * 0.3, r * 0.6);
      }
      ctx.stroke();
      ctx.restore();
    };
    for (const side of [0, 1] as const) {
      const lean = side === 0 ? 0.5 : -0.5;
      const f = (s: number, t: number) => on(side, s, t, w0, w1, z0, z1);
      for (const s of [-0.86, 0, 0.86]) path([f(s, 0.03), f(s, 0.97)], cut, 0.28);
      for (const [col, s] of [-0.43, 0.43].entries()) {
        for (let k = 0; k < 17; k++) {
          const t = 0.055 + k * 0.0555;
          if (k >= 11 && k <= 13) continue;
          const [x, y] = f(s, t);
          sign(k * 5 + col * 3 + side * 2, x, y, 1.12 - t * 0.35, lean);
        }
        // the royal ring: a lapis oval in a gold cord
        const [x, y] = f(s, 0.055 + 12 * 0.0555);
        ctx.save();
        ctx.transform(1, lean, 0, 1, x, y);
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.02, 4.7, 0, 0, Math.PI * 2);
        ctx.fillStyle = rgb([34, 78, 150], night ? 0.95 : side ? 0.85 : 1.1);
        ctx.fill();
        ctx.strokeStyle = rgb(GOLD, night ? 0.95 : 1);
        ctx.lineWidth = 0.42;
        ctx.stroke();
        path([[-1, 5], [1, 5]], rgb(GOLD, night ? 0.95 : 1), 0.45);
        ctx.fillStyle = rgb(GOLD);
        ctx.beginPath();
        ctx.arc(0, -2.7, 0.5, 0, Math.PI * 2);
        ctx.fill();
        path([[-0.55, -0.6], [0.55, -0.6]], rgb(GOLD), 0.34);
        path([[0, -1.3], [0, 0.7]], rgb(GOLD), 0.34);
        path([[-0.6, 2.4], [-0.2, 2], [0.2, 2.4], [0.6, 2]], rgb(GOLD), 0.3);
        ctx.restore();
      }
    }
    if (night) glow(0, -94, 17, [255, 214, 120], 0.75);
    poly([P(-w1, w1, z1), P(w1, w1, z1), P(0, 0, 100)], night ? "rgb(255,220,130)" : "rgb(255,218,120)");
    poly([P(w1, w1, z1), P(w1, -w1, z1), P(0, 0, 100)], night ? "rgb(222,166,70)" : "rgb(212,156,52)");
    path([P(w1, w1, z1), P(0, 0, 100)], "rgba(255,248,214,0.9)", 0.35);
    // two sphinxes keep watch on either side of the steps
    for (const m of [-1, 1]) {
      ctx.save();
      ctx.translate(m * 14.5, 7.2);
      ctx.scale(m, 1);
      const body = rgb(SAND, night ? 0.92 : 1.02);
      const back = rgb(SAND, night ? 0.66 : 0.8);
      ctx.fillStyle = back;
      ctx.fillRect(-4.6, -1.3, 10.2, 1.9);
      ctx.fillStyle = rgb(SAND, night ? 0.8 : 1.1);
      ctx.fillRect(-4.6, -1.7, 10.2, 0.6);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-4, -1.7); ctx.quadraticCurveTo(-4.6, -5, -2.2, -5); ctx.quadraticCurveTo(-0.4, -4.4, 0.7, -5.2);
      ctx.lineTo(2.3, -4.6); ctx.lineTo(2.5, -2.8); ctx.lineTo(5.2, -2.7); ctx.quadraticCurveTo(5.6, -1.7, 5, -1.7); ctx.closePath();
      ctx.fill();
      path([[-1.5, -1.9], [-1.3, -3.4], [-2.6, -4.1]], rgb(SAND, 0.62), 0.28);
      path([[-4, -2], [-5, -2.6], [-4.8, -3.6]], body, 0.45);
      // the striped royal headdress
      ctx.fillStyle = rgb(GOLD, night ? 0.9 : 1);
      ctx.beginPath();
      ctx.moveTo(-0.1, -3.9); ctx.quadraticCurveTo(0, -8.4, 1.9, -8.5); ctx.quadraticCurveTo(2.9, -8.3, 2.9, -7.3); ctx.lineTo(1.7, -7); ctx.lineTo(1.5, -3.7); ctx.closePath();
      ctx.fill();
      for (const y of [-7.2, -6.3, -5.4, -4.5]) path([[0.25, y], [1.5, y + 0.15]], rgb([34, 78, 150], 1), 0.3);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(1.6, -7.2); ctx.lineTo(2.85, -7.3); ctx.lineTo(3.15, -6.3); ctx.lineTo(2.85, -5.4); ctx.lineTo(1.6, -5.1); ctx.closePath();
      ctx.fill();
      path([[2.3, -6.7], [2.6, -6.7]], "rgba(60,36,20,0.95)", 0.32);
      ctx.restore();
    }
  } else if (id === "washington") {
    // a plain white marble obelisk in a ring of flags, with a slightly darker lower third, as on the original
    const WHITE: Tone = [244, 243, 238];
    const LOW: Tone = [232, 228, 216];
    ground(20);
    const disc = (r: number, z: number, h: number, c: Tone) => {
      ctx.fillStyle = rgb(c, night ? 0.6 : 0.78);
      ctx.beginPath();
      ctx.ellipse(0, -z, r * HW * 1.41, r * HH * 1.41, 0, 0, Math.PI);
      ctx.ellipse(0, -z - h, r * HW * 1.41, r * HH * 1.41, 0, Math.PI, 0, true);
      ctx.fill();
      ctx.fillStyle = rgb(c, night ? 0.82 : 1);
      ctx.beginPath();
      ctx.ellipse(0, -z - h, r * HW * 1.41, r * HH * 1.41, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    disc(0.82, 0, 1.4, [214, 216, 222]);
    disc(0.6, 1.4, 1, [236, 236, 236]);
    const flags = Array.from({ length: 12 }, (_, k) => {
      const a = (k / 12) * Math.PI * 2;
      return { x: Math.cos(a) * 0.76 * HW * 1.41, y: Math.sin(a) * 0.76 * HH * 1.41 - 1.4, k };
    }).sort((a, b) => a.y - b.y);
    const flag = ({ x, y, k }: { x: number; y: number; k: number }) => {
      path([[x, y], [x, y - 13]], night ? "rgb(170,178,196)" : "rgb(150,158,176)", 0.42);
      ctx.fillStyle = rgb(GOLD);
      ctx.beginPath();
      ctx.arc(x, y - 13.3, 0.45, 0, Math.PI * 2);
      ctx.fill();
      const c: Tone = k % 2 ? [32, 168, 178] : [30, 62, 128];
      ctx.fillStyle = rgb(c, night ? 0.85 : 1);
      ctx.beginPath();
      ctx.moveTo(x, y - 12.8);
      ctx.quadraticCurveTo(x + 1.6, y - 13.6, x + 3, y - 12.7);
      ctx.quadraticCurveTo(x + 4.2, y - 12, x + 5.2, y - 12.6);
      ctx.lineTo(x + 5.2, y - 9.6);
      ctx.quadraticCurveTo(x + 4, y - 9, x + 2.8, y - 9.8);
      ctx.quadraticCurveTo(x + 1.6, y - 10.6, x, y - 9.8);
      ctx.fill();
      ctx.fillStyle = rgb(GOLD);
      ctx.beginPath();
      ctx.arc(x + 2.5, y - 11.3, 0.7, 0, Math.PI * 2);
      ctx.fill();
    };
    flags.filter((f) => f.y < -1.4).forEach(flag);
    const [w0, w1, z0, z1] = [0.24, 0.155, 2.4, 112];
    const cut = 0.3;
    const mid = w0 + (w1 - w0) * cut;
    const zm = z0 + (z1 - z0) * cut;
    shaft(w0, mid, z0, zm, LOW);
    shaft(mid, w1, zm, z1, WHITE);
    // courses of stone, barely there
    for (const side of [0, 1] as const) for (let k = 1; k < 26; k++) {
      const t = k / 26;
      path([on(side, -1, t, w0, w1, z0, z1), on(side, 1, t, w0, w1, z0, z1)], "rgba(110,112,128,0.16)", 0.22);
    }
    path([P(w0, w0, z0), P(w1, w1, z1)], "rgba(255,255,255,0.8)", 0.35);
    // the door with a gold star over it
    poly([on(0, -0.3, 0, w0, w1, z0, z1), on(0, 0.3, 0, w0, w1, z0, z1), on(0, 0.3, 0.05, w0, w1, z0, z1), on(0, -0.3, 0.05, w0, w1, z0, z1)], night ? "rgb(255,214,130)" : "rgb(72,82,104)");
    {
      const [x, y] = on(0, 0, 0.085, w0, w1, z0, z1);
      ctx.fillStyle = rgb(GOLD, night ? 1 : 0.92);
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const r = k % 2 ? 0.55 : 1.35;
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.fill();
    }
    poly([P(-w1, w1, z1), P(w1, w1, z1), P(0, 0, 121)], rgb(WHITE, night ? 0.86 : 1.03));
    poly([P(w1, w1, z1), P(w1, -w1, z1), P(0, 0, 121)], rgb(WHITE, night ? 0.6 : 0.8));
    for (const [side, s] of [[0, -0.32], [0, 0.32], [1, -0.32], [1, 0.32]] as [0 | 1, number][]) {
      const [x, y] = on(side, s, 0.12, w1, 0.03, z1, 121);
      ctx.fillStyle = night ? "rgb(255,120,90)" : "rgb(96,104,124)";
      ctx.fillRect(x - 0.35, y - 0.6, 0.7, 0.9);
    }
    if (night) glow(0, -121, 9, [255, 244, 214], 0.9);
    ctx.fillStyle = night ? "rgb(255,250,230)" : "rgb(196,206,222)";
    ctx.beginPath();
    ctx.arc(0, -121, 0.6, 0, Math.PI * 2);
    ctx.fill();
    flags.filter((f) => f.y >= -1.4).forEach(flag);
  } else {
    // a triumphal column: a marble pedestal with a wreath, a ribbon of carved stories winding up, a gilded figure with a lantern
    const MARBLE: Tone = [238, 228, 208];
    const line = night ? "rgba(96,72,46,0.6)" : "rgba(134,112,82,0.62)";
    ground(17);
    shaft(0.56, 0.56, 0, 2, MARBLE);
    shaft(0.45, 0.45, 2, 4, MARBLE);
    shaft(0.37, 0.37, 4, 17, MARBLE);
    shaft(0.43, 0.43, 17, 19, MARBLE);
    // laurel wreaths and lines of an inscription
    for (const side of [0, 1] as const) {
      const lean = side === 0 ? 0.5 : -0.5;
      const [x, y] = on(side, 0, 0.55, 0.37, 0.37, 4, 17);
      ctx.save();
      ctx.transform(1, lean, 0, 1, x, y);
      ctx.strokeStyle = rgb(GOLD, night ? 0.9 : side ? 0.72 : 0.86);
      for (let k = 0; k < 14; k++) {
        const a = -Math.PI / 2 + 0.3 + (k / 13) * (Math.PI * 2 - 0.6);
        const [cx, cy] = [Math.cos(a) * 2.7, Math.sin(a) * 2.9];
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a + 0.9) * 1, cy + Math.sin(a + 0.9) * 1);
        ctx.stroke();
      }
      for (const d of [-0.9, 0, 0.9]) path([[-1.3 + Math.abs(d) * 0.3, d], [1.3 - Math.abs(d) * 0.3, d]], line, 0.32);
      ctx.restore();
    }
    const R0 = 5.2;
    const R1 = 4.5;
    const [z0, z1] = [22, 80];
    const rad = (t: number) => R0 + (R1 - R0) * t;
    /** A drum between two heights with the light from the left. */
    const drum = (r0: number, r1: number, a: number, b: number, c: Tone, cap = true) => {
      const g = ctx.createLinearGradient(-r0, 0, r0, 0);
      const k = night ? 0.8 : 1;
      g.addColorStop(0, rgb(c, 0.86 * k));
      g.addColorStop(0.32, rgb(c, 1.05 * k));
      g.addColorStop(1, rgb(c, 0.64 * k));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-r0, -a);
      ctx.ellipse(0, -a, r0, r0 / 2, 0, Math.PI, 0, true);
      ctx.lineTo(r1, -b);
      ctx.ellipse(0, -b, r1, r1 / 2, 0, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();
      if (!cap) return;
      ctx.fillStyle = rgb(c, 1.08 * dim);
      ctx.beginPath();
      ctx.ellipse(0, -b, r1, r1 / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drum(6.6, 6.2, 19, 22, MARBLE);
    drum(R0, R1, z0, z1, MARBLE, false);
    // the ribbon: twelve turns rising to the right, with small figures walking up it
    const TURNS = 11;
    const step = (z1 - z0) / TURNS;
    const at = (k: number, f: number, lift: number): Pt => {
      const z = z0 + (k + f) * step + lift;
      const r = rad((z - z0) / (z1 - z0));
      const a = Math.PI * (1 - f);
      return [Math.cos(a) * r, -z + Math.sin(a) * (r / 2)];
    };
    for (let k = 0; k < TURNS; k++) {
      const hi = Array.from({ length: 15 }, (_, i) => at(k, i / 14, 0));
      path(hi.filter((p) => p[1] > -z1 + 0.6), line, 0.4);
      if (k === TURNS - 1) continue;
      for (let i = 1; i < 11; i++) {
        const f = i / 11;
        const [x, y] = at(k, f, step * 0.28);
        const w = Math.sin(Math.PI * f);
        const kind = (k * 7 + i * 3) % 5;
        ctx.strokeStyle = night ? "rgba(110,82,50,0.75)" : "rgba(150,124,90,0.85)";
        ctx.lineWidth = 0.55 * (0.5 + w * 0.5);
        ctx.beginPath();
        if (kind === 4) {
          ctx.moveTo(x - 0.8 * w, y + 0.7); ctx.quadraticCurveTo(x, y + 1.4, x + 0.8 * w, y + 0.6);
          ctx.moveTo(x, y + 0.9); ctx.lineTo(x, y - 1.2); ctx.lineTo(x + 0.7 * w, y - 0.1);
        } else {
          ctx.moveTo(x - 0.3 * w, y + 1.1); ctx.lineTo(x, y); ctx.lineTo(x + 0.3 * w, y + 1.1);
          ctx.moveTo(x, y); ctx.lineTo(x, y - 0.8);
          ctx.moveTo(x, y - 0.6); ctx.lineTo(x + (kind % 2 ? 0.7 : -0.6) * w, y - 0.3);
          if (kind === 2) { ctx.moveTo(x + 0.7 * w, y + 1); ctx.lineTo(x + 0.7 * w, y - 1.6); }
        }
        ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(x, y - 1.25, 0.34 * (0.6 + 0.4 * w), 0, Math.PI * 2);
        if (kind !== 4) ctx.fill();
      }
    }
    // capital and platform
    drum(4.6, 6, 80, 82.6, MARBLE);
    shaft(0.31, 0.31, 82.6, 85, MARBLE);
    drum(2.6, 2.2, 85, 88, MARBLE);
    // the figure of First Light, gilded, holding a lantern up
    if (night) glow(4, -100.5, 15, [255, 214, 120], 0.95);
    const g = ctx.createLinearGradient(-2.4, 0, 2.4, 0);
    g.addColorStop(0, night ? "rgb(255,222,130)" : "rgb(255,226,138)");
    g.addColorStop(1, night ? "rgb(176,122,44)" : "rgb(190,134,42)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-1.9, -88); ctx.quadraticCurveTo(-1.5, -92.5, -1.25, -95); ctx.quadraticCurveTo(-1.2, -96.4, 0, -96.5);
    ctx.quadraticCurveTo(1.2, -96.4, 1.2, -95); ctx.quadraticCurveTo(1.5, -92, 2, -88); ctx.closePath();
    ctx.fill();
    path([[0.8, -95.6], [2.6, -97], [3.9, -99.2]], night ? "rgb(240,196,100)" : "rgb(224,172,70)", 0.75);
    path([[-0.9, -95.4], [-2, -93.2], [-1.3, -91.6]], night ? "rgb(240,196,100)" : "rgb(240,190,84)", 0.7);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -97.6, 1.05, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI * (0.18 + k * 0.16);
      path([[Math.cos(a) * 1.2, -97.7 + Math.sin(a) * 1.2], [Math.cos(a) * 2.2, -97.7 + Math.sin(a) * 2.2]], rgb(GOLD), 0.32);
    }
    ctx.fillStyle = "rgb(60,48,34)";
    ctx.fillRect(3.1, -101.9, 1.8, 0.5);
    ctx.fillRect(3.1, -99.5, 1.8, 0.5);
    ctx.fillStyle = "rgb(255,236,160)";
    ctx.fillRect(3.3, -101.4, 1.4, 1.9);
  }
  if (selected) path([P(-0.75, -0.75, 0), P(0.75, -0.75, 0), P(0.75, 0.75, 0), P(-0.75, 0.75, 0), P(-0.75, -0.75, 0)], "rgba(160,250,255,0.95)", 1.3);
  ctx.restore();
}
