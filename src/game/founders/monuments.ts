/**
 * The ten monuments of Expo Park (server/founders/monuments.sql): each has a design of its own and one owner in the
 * whole world, whose name stands on its plate. The old wonders are drawn after the ancient originals; the three
 * towers (beacon, lace, spire) are our own designs under our own names.
 * Vector drawing in map pixels, so the same code serves the map and the pictures on /founders.
 */
export type MonumentId = "stones" | "guardians" | "leaning" | "steps" | "arena" | "beacon" | "lace" | "lighthouse" | "pyramid" | "spire";

export interface Monument {
  id: MonumentId;
  /** Where it stands in the park, in tiles from the park's middle. */
  dx: number;
  dy: number;
  /** Height and half width in map pixels at scale 1, for taps and pictures. */
  height: number;
  half: number;
}

/** The park in world tiles: the first and last column and row of its island (water plots 47..49-28..30). */
export const PARK = { x0: 368, x1: 388, y0: 223, y1: 234 };
export const PARK_NAME = "Expo Park";
export const PARK_MID = { x: (PARK.x0 + PARK.x1) / 2, y: (PARK.y0 + PARK.y1) / 2 };
/** The plots of the park, for links and for the card of the park. */
export const PARK_PLOTS = [47, 48, 49].flatMap((c) => [28, 29, 30].map((r) => `${PARK_NAME} ${c}-${r}`));
/** How much bigger the monuments stand in the park than on their pictures. */
export const PARK_ZOOM = 1.22;
export const inPark = (x: number, y: number) => x >= PARK.x0 && x <= PARK.x1 && y >= PARK.y0 && y <= PARK.y1;
export const isPark = (q: string) => ["expo park", "expo", "экспо парк", "экспо-парк"].includes(q.trim().toLowerCase());

/** The tall ones along the far side, the low ones in front, so that none hides another in the first view. */
export const MONUMENTS: Monument[] = [
  { id: "stones", dx: -8.2, dy: 3.2, height: 26, half: 24 },
  { id: "guardians", dx: -4.1, dy: 3.2, height: 44, half: 25 },
  { id: "leaning", dx: -4.1, dy: -3.2, height: 86, half: 16 },
  { id: "steps", dx: 0, dy: 3.2, height: 58, half: 28 },
  { id: "arena", dx: 4.1, dy: 3.2, height: 34, half: 28 },
  { id: "beacon", dx: 4.1, dy: -3.2, height: 118, half: 17 },
  { id: "lace", dx: 0, dy: -3.2, height: 128, half: 21 },
  { id: "lighthouse", dx: -8.2, dy: -3.2, height: 112, half: 17 },
  { id: "pyramid", dx: 8.2, dy: 3.2, height: 62, half: 30 },
  { id: "spire", dx: 8.2, dy: -3.2, height: 146, half: 18 },
];

export type Pt = [number, number];
export type Tone = [number, number, number];
const HW = 16;
const HH = 8;
const R2 = Math.SQRT2;
const rgb = (c: Tone, k = 1, a = 1) => `rgba(${c.map((v) => Math.min(255, Math.max(0, Math.round(v * k)))).join(",")},${a})`;
const P = (u: number, v: number, z: number): Pt => [(u - v) * HW, (u + v) * HH - z];
const GOLD: Tone = [240, 194, 84];

export const monumentHit = (m: Pick<Monument, "half" | "height">, wx: number, wy: number, px: number, py: number, zoom = PARK_ZOOM) =>
  Math.abs(wx - px) < m.half * zoom * 0.85 && wy < py + 14 * zoom && wy > py - (m.height + 4) * zoom;

export function kit(ctx: CanvasRenderingContext2D, night: boolean) {
  const dim = night ? 0.62 : 1;
  /** Stone lit from the ground at night: warm at the foot, fading upwards. */
  const stone = (c: Tone, k: number) => {
    if (!night) return rgb(c, k);
    const g = ctx.createLinearGradient(0, 4, 0, -120);
    g.addColorStop(0, rgb([c[0] * 1.06, c[1] * 0.96, c[2] * 0.8], k));
    g.addColorStop(1, rgb(c, k * 0.6));
    return g;
  };
  const line = (pts: Pt[]) => pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  const poly = (pts: Pt[], fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    line(pts);
    ctx.closePath();
    ctx.fill();
  };
  const path = (pts: Pt[], stroke: string, w: number) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = w;
    ctx.beginPath();
    line(pts);
    ctx.stroke();
  };
  const dot = (x: number, y: number, r: number, fill: string, ry = r) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  };
  /** The shadow by day, the pool of light by night. */
  const ground = (r: number) => (night ? glow(0, 1, r * 1.9, [255, 206, 120], 0.5, 0.5) : dot(4, 2, r * 1.12, "rgba(20,28,52,0.2)", r * 0.54));
  /** A block centred on (u, v), half sizes a and b at the foot and a1, b1 at the top. */
  const block = (u: number, v: number, a: number, b: number, z0: number, z1: number, c: Tone, a1 = a, b1 = b, top?: Tone) => {
    poly([P(u - a, v + b, z0), P(u + a, v + b, z0), P(u + a1, v + b1, z1), P(u - a1, v + b1, z1)], stone(c, 1));
    poly([P(u + a, v + b, z0), P(u + a, v - b, z0), P(u + a1, v - b1, z1), P(u + a1, v + b1, z1)], stone(c, 0.76));
    if (a1 > 0.01) poly([P(u - a1, v - b1, z1), P(u + a1, v - b1, z1), P(u + a1, v + b1, z1), P(u - a1, v + b1, z1)], rgb(top ?? c, 1.08 * dim));
  };
  /** A drum of radius r0 (tiles) at height z0 and r1 at z1, the light from the left. */
  const drum = (r0: number, r1: number, z0: number, z1: number, c: Tone, cap: Tone | null = c, u = 0, v = 0) => {
    const [x, y] = P(u, v, 0);
    const [a, b] = [r0 * HW * R2, r1 * HW * R2];
    const g = ctx.createLinearGradient(x - a, 0, x + a, 0);
    const k = night ? 0.82 : 1;
    g.addColorStop(0, rgb(c, 0.88 * k));
    g.addColorStop(0.32, rgb(c, 1.06 * k));
    g.addColorStop(1, rgb(c, 0.64 * k));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y - z0, a, a / 2, 0, Math.PI, 0, true);
    ctx.lineTo(x + b, y - z1);
    ctx.ellipse(x, y - z1, b, b / 2, 0, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    if (cap) dot(x, y - z1, b, rgb(cap, 1.08 * dim), b / 2);
  };
  /** A point on the near half of a drum: f runs 0..1 from left to right. */
  const round = (r: number, f: number, z: number): Pt => {
    const a = Math.PI * (1 - f);
    return [Math.cos(a) * r * HW * R2, Math.sin(a) * r * HH * R2 - z];
  };
  /** A row of arches around the near half of a drum. */
  const arcade = (r: number, z: number, h: number, n: number, fill: string) => {
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n;
      const turn = Math.sin(Math.PI * f);
      const w = ((r * HW * R2 * Math.PI) / n / 2) * 0.62 * (0.25 + 0.75 * turn);
      const [x, y] = round(r, f, z);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.lineTo(x - w, y - h * 0.6);
      ctx.quadraticCurveTo(x - w, y - h, x, y - h);
      ctx.quadraticCurveTo(x + w, y - h, x + w, y - h * 0.6);
      ctx.lineTo(x + w, y);
      ctx.fill();
    }
  };
  return { dim, stone, poly, path, dot, glow, ground, block, drum, round, arcade };
}
export type Kit = ReturnType<typeof kit>;

const LIT = "rgb(255,214,130)";

const DRAW: Record<MonumentId, (ctx: CanvasRenderingContext2D, k: Kit, night: boolean) => void> = {
  // a ring of standing stones with their lintels; the dawn is kept in a crystal on the altar
  stones(ctx, { block, dot, glow, ground, poly, dim }, night) {
    const GREY: Tone = [176, 178, 172];
    ground(23);
    dot(0, 0, 1.02 * HW * R2, rgb([122, 170, 92], night ? 0.55 : 1), 1.02 * HH * R2);
    dot(0, 0, 0.62 * HW * R2, rgb([204, 190, 146], night ? 0.6 : 1), 0.62 * HH * R2);
    const N = 10;
    const at = (i: number) => [Math.cos((i / N) * Math.PI * 2 + 0.3) * 0.84, Math.sin((i / N) * Math.PI * 2 + 0.3) * 0.84];
    const items: { d: number; draw: () => void }[] = [];
    for (let i = 0; i < N; i++) {
      const [u, v] = at(i);
      const h = i === 3 ? 7 : 15 + ((i * 7) % 3) * 0.8;
      items.push({ d: u + v, draw: () => {
        block(u, v, 0.1, 0.1, 0, h, GREY, 0.08, 0.08);
        const [x, y] = P(u, v, h * 0.35);
        dot(x - 1, y + 0.6, 0.7, rgb([112, 146, 84], dim, 0.75), 1.1);
      } });
      // lintels rest on neighbours of full height; one has fallen long ago
      if (i === 2 || i === 3 || i === 7) continue;
      const [u2, v2] = at((i + 1) % N);
      items.push({ d: Math.max(u + v, u2 + v2) + 0.01, draw: () => {
        const top: Pt[] = [P(u, v, 18.6), P(u2, v2, 18.6)];
        const [a, b] = top[0][0] < top[1][0] ? top : [top[1], top[0]];
        poly([[a[0] - 1.8, a[1]], [b[0] + 1.8, b[1]], [b[0] + 1.8, b[1] + 3], [a[0] - 1.8, a[1] + 3]], rgb(GREY, night ? 0.7 : 0.92));
        poly([[a[0] - 1.8, a[1]], [b[0] + 1.8, b[1]], [b[0] + 1, b[1] - 1.4], [a[0] - 1, a[1] - 1.4]], rgb(GREY, 1.12 * dim));
      } });
    }
    items.push({ d: 0, draw: () => {
      block(0, 0, 0.17, 0.12, 0, 4, [150, 152, 150]);
      glow(0, -9, night ? 22 : 12, [255, 190, 110], night ? 0.9 : 0.55);
      poly([[0, -14], [2.2, -8.4], [0, -4], [-2.2, -8.4]], "rgb(255,196,112)");
      poly([[0, -14], [2.2, -8.4], [0, -4]], "rgb(244,136,92)");
    } });
    items.sort((p, q) => p.d - q.d).forEach((q) => q.draw());
  },

  // three great faces on a terrace look over the sea, each with a red stone on its head
  guardians(ctx, { block, dot, glow, ground, poly, path }, night) {
    const TUFF: Tone = [148, 138, 122];
    ground(24);
    block(0, 0, 0.95, 0.42, 0, 3, [168, 158, 138]);
    block(0, 0, 0.88, 0.35, 3, 6, [186, 176, 154]);
    for (let i = 0; i < 9; i++) path([P(-0.95 + i * 0.21, 0.42, 0), P(-0.95 + i * 0.21, 0.42, 3)], "rgba(70,60,44,0.4)", 0.35);
    const k = night ? 0.72 : 1;
    [[-0.6, 0.92, 0], [0, 1.08, 1], [0.58, 0.86, 0]].forEach(([u, s, eyes], i) => {
      const [x, y] = P(u, 0, 6);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      // the shaded side, then the lit face
      poly([[1, 1.4], [6, -1], [5.4, -13], [5, -26], [2, -27.6], [0, -12]], rgb(TUFF, 0.66 * k));
      ctx.fillStyle = rgb(TUFF, 1.06 * k);
      ctx.beginPath();
      ctx.moveTo(-6, 0.6); ctx.lineTo(-5.6, -8); ctx.quadraticCurveTo(-4.6, -11.4, -4.8, -13.4);
      ctx.lineTo(-5.2, -24); ctx.quadraticCurveTo(-4.8, -28, -1, -28); ctx.quadraticCurveTo(3, -28, 3, -25);
      ctx.lineTo(3, -13); ctx.quadraticCurveTo(3, -10.6, 3.6, -8); ctx.lineTo(3.8, 1.2); ctx.closePath();
      ctx.fill();
      // the brow, the deep eyes, the long nose, the closed mouth and the chin
      poly([[-5.4, -23], [3.2, -23.4], [3.2, -21.6], [-5.2, -21]], rgb(TUFF, 1.22 * k));
      for (const e of [-3.2, 1.2]) {
        dot(e, -19.8, 1.5, rgb(TUFF, 0.4 * k), 1.1);
        if (eyes) { dot(e, -19.8, 1.1, night ? LIT : "rgb(250,246,232)", 0.75); dot(e, -19.8, 0.45, "rgb(40,30,26)"); }
      }
      poly([[-1.8, -21.4], [-0.4, -21.4], [0.6, -14.6], [-2.8, -14.6]], rgb(TUFF, 1.24 * k));
      path([[0.6, -14.6], [-2.8, -14.6]], rgb(TUFF, 0.5 * k), 0.6);
      path([[-3.4, -12.4], [1.4, -12.6]], rgb(TUFF, 0.5 * k), 0.7);
      poly([[-4.2, -10.6], [2.4, -10.8], [1.6, -8.4], [-3.4, -8.4]], rgb(TUFF, 1.16 * k));
      path([[3.4, -22], [4, -14]], rgb(TUFF, 0.9 * k), 0.9);
      path([[-5.2, -4], [-1.6, -1.6], [1.4, -4]], rgb(TUFF, 0.7 * k), 0.6);
      if (i !== 2) {
        const RED: Tone = [172, 78, 54];
        poly([[-4.8, -27], [4.2, -27], [4, -32], [-4.6, -32]], rgb(RED, k));
        dot(-0.3, -27, 4.5, rgb(RED, 0.9 * k), 1.4);
        dot(-0.3, -32, 4.3, rgb(RED, 1.2 * k), 1.4);
        dot(-0.3, -33, 2, rgb(RED, 1.05 * k), 0.8);
      }
      ctx.restore();
    });
    if (night) glow(0, -8, 26, [255, 206, 120], 0.3, 0.6);
  },

  // seven rings of white arches, leaning over their own shadow, with the bells on top
  leaning(ctx, { drum, arcade, ground, glow, path, round, dot }, night) {
    const MARBLE: Tone = [244, 236, 218];
    ground(17);
    drum(0.66, 0.66, 0, 2, [198, 190, 172]);
    ctx.save();
    ctx.translate(-3, -1);
    ctx.rotate(0.088);
    const hole = night ? "rgba(255,206,118,0.95)" : "rgba(108,96,84,0.75)";
    drum(0.47, 0.46, 1, 15, MARBLE);
    arcade(0.47, 2.5, 9.6, 9, night ? "rgba(140,96,50,0.8)" : "rgba(150,136,116,0.6)");
    for (let k = 0; k < 6; k++) {
      const z = 15 + k * 8.6;
      drum(0.5, 0.5, z, z + 1.2, MARBLE);
      drum(0.45, 0.45, z + 1.2, z + 8.6, MARBLE);
      arcade(0.45, z + 1.5, 5.8, 12, hole);
      path(Array.from({ length: 13 }, (_, i) => round(0.5, i / 12, z + 1.2)), "rgba(255,255,255,0.75)", 0.35);
    }
    drum(0.5, 0.5, 66.6, 68, MARBLE);
    drum(0.33, 0.33, 68, 79, MARBLE);
    arcade(0.33, 69, 7.6, 6, hole);
    // the bell in the middle arch
    dot(0, -75 + 0.33 * HH * R2, 1.1, "rgb(196,140,52)", 1.6);
    drum(0.37, 0.37, 79, 80.4, MARBLE);
    path([[0, -80], [0, -88]], "rgb(120,120,130)", 0.45);
    ctx.fillStyle = "rgb(196,48,52)";
    ctx.beginPath();
    ctx.moveTo(0, -88); ctx.quadraticCurveTo(3, -89.4, 6, -87.4); ctx.lineTo(6, -84.4); ctx.quadraticCurveTo(3, -86.2, 0, -84.8);
    ctx.fill();
    ctx.restore();
    if (night) glow(4, -40, 34, [255, 214, 130], 0.28);
  },

  // nine terraces of a sun temple in the forest, a stair on every side, two feathered serpents at the foot
  steps(ctx, { block, poly, path, dot, glow, ground, stone }, night) {
    const LIME: Tone = [214, 200, 164];
    ground(30);
    const T = 9;
    const w = (i: number) => 1.22 - i * 0.102;
    for (let i = 0; i < T; i++) {
      block(0, 0, w(i), w(i), i * 4.4, (i + 1) * 4.4, LIME, w(i) - 0.02, w(i) - 0.02);
      for (const s of [-0.75, -0.5, 0.5, 0.75]) {
        poly([P((s - 0.07) * w(i), w(i), i * 4.4 + 1), P((s + 0.07) * w(i), w(i), i * 4.4 + 1), P((s + 0.07) * w(i), w(i), i * 4.4 + 3.2), P((s - 0.07) * w(i), w(i), i * 4.4 + 3.2)], "rgba(110,92,58,0.35)");
        poly([P(w(i), (s - 0.07) * w(i), i * 4.4 + 1), P(w(i), (s + 0.07) * w(i), i * 4.4 + 1), P(w(i), (s + 0.07) * w(i), i * 4.4 + 3.2), P(w(i), (s - 0.07) * w(i), i * 4.4 + 3.2)], "rgba(80,64,40,0.4)");
      }
      if (i % 3 === 1) { const [x, y] = P(-w(i) + 0.12, w(i), i * 4.4 + 4); dot(x, y, 1.6, "rgba(86,138,66,0.75)", 0.8); }
    }
    const H = T * 4.4;
    const e = w(T - 1);
    // the stairs of the two near sides
    const stair = (side: 0 | 1) => {
      const q = (s: number, t: number): Pt => {
        const d = w(0) + 0.14 + (e - w(0) - 0.12) * t;
        return side ? P(d, s, H * t) : P(s, d, H * t);
      };
      poly([q(-0.24, 0), q(0.24, 0), q(0.24, 1), q(-0.24, 1)], stone(LIME, side ? 0.86 : 1.12));
      for (let k = 1; k < 24; k++) path([q(-0.19, k / 24), q(0.19, k / 24)], side ? "rgba(70,54,30,0.45)" : "rgba(120,100,62,0.5)", 0.4);
      for (const s of [-0.24, 0.24]) {
        path([q(s, 0), q(s, 1)], rgb(LIME, night ? 0.8 : side ? 1 : 1.2), 1.3);
        const [x, y] = q(s, 0);
        dot(x, y - 1.2, 1.9, rgb([92, 152, 122], night ? 0.7 : 1), 1.4);
        dot(x + 0.5, y - 1.7, 0.4, "rgb(40,30,20)");
      }
    };
    stair(1);
    stair(0);
    block(0, 0, 0.31, 0.31, H, H + 9, LIME);
    const door = night ? LIT : "rgba(70,52,34,0.9)";
    poly([P(-0.1, 0.31, H), P(0.1, 0.31, H), P(0.1, 0.31, H + 6), P(-0.1, 0.31, H + 6)], door);
    poly([P(0.31, 0.1, H), P(0.31, -0.1, H), P(0.31, -0.1, H + 6), P(0.31, 0.1, H + 6)], door);
    block(0, 0, 0.35, 0.35, H + 9, H + 11, [198, 96, 62]);
    glow(0, -H - 17, night ? 22 : 12, [255, 206, 90], night ? 0.9 : 0.5);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      path([[Math.cos(a) * 3.4, -H - 16 + Math.sin(a) * 3.4], [Math.cos(a) * 5, -H - 16 + Math.sin(a) * 5]], rgb(GOLD), 0.8);
    }
    dot(0, -H - 16, 3.2, "rgb(255,214,104)");
    dot(0, -H - 16, 2, "rgb(236,164,58)");
  },

  // an oval arena of three storeys of arches; the far wall stands a storey higher than the near one
  arena(ctx, { drum, arcade, dot, ground, glow, path, round, dim }, night) {
    const TRAV: Tone = [226, 204, 168];
    ground(30);
    const hole = night ? "rgba(255,196,104,0.95)" : "rgba(98,76,56,0.8)";
    const r = 1.2;
    const [rx, ry] = [r * HW * R2, r * HH * R2];
    drum(r + 0.06, r + 0.06, 0, 1.4, [206, 190, 160]);
    // the inside of the far wall
    dot(0, -28, rx, rgb(TRAV, 0.98 * dim), ry);
    ctx.fillStyle = rgb(TRAV, 0.86 * dim);
    ctx.fillRect(-rx, -28, 2 * rx, 12);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -28, rx - 1.6, ry - 0.8, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -20, rx - 1.6, ry - 0.8, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = rgb(TRAV, 0.66 * dim);
    ctx.fillRect(-rx, -60, 2 * rx, 60);
    for (let k = 1; k < 12; k++) {
      const a = Math.PI + (k / 12) * Math.PI;
      dot(Math.cos(a) * (rx - 2.4), -26 + Math.sin(a) * (ry - 1) + 4, 1, hole, 1.7);
    }
    // rows of seats down to the sand
    for (let i = 0; i < 7; i++) dot(0, -20 + i * 1.7, (rx - 2.6) * (1 - i * 0.085), rgb(TRAV, (i % 2 ? 0.78 : 0.95) * dim), (ry - 1.4) * (1 - i * 0.085));
    dot(0, -8.2, rx * 0.4, rgb([232, 202, 140], night ? 0.95 : 1.05), ry * 0.4);
    if (night) glow(0, -10, 20, [255, 214, 130], 0.7, 0.5);
    ctx.restore();
    // the near wall, two storeys; its top line steps down from the far wall
    ctx.fillStyle = rgb(TRAV, 0.98 * dim);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-rx - 1, -28); ctx.lineTo(-rx * 0.86, -26); ctx.lineTo(-rx * 0.8, -20); ctx.lineTo(rx * 0.62, -20); ctx.lineTo(rx * 0.72, -24); ctx.lineTo(rx * 0.86, -27); ctx.lineTo(rx + 1, -28);
    ctx.lineTo(rx + 1, 20); ctx.lineTo(-rx - 1, 20); ctx.closePath();
    ctx.clip();
    const wall = (z0: number, z1: number) => {
      drum(r, r, z0, z1, TRAV, null);
      arcade(r, z0 + 1, (z1 - z0) * 0.68, 17, hole);
      path(Array.from({ length: 21 }, (_, i) => round(r, i / 20, z1)), "rgba(255,246,222,0.85)", 0.8);
      path(Array.from({ length: 21 }, (_, i) => round(r, i / 20, z1 - 0.8)), "rgba(110,86,56,0.45)", 0.35);
    };
    wall(1.4, 11);
    wall(11, 20);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-rx - 2, -60, rx * 0.22 + 2, 80);
    ctx.rect(rx * 0.62, -60, rx * 0.5, 80);
    ctx.clip();
    wall(20, 28);
    ctx.restore();
    ctx.restore();
    // laurel green banners at the main gate
    for (const f of [0.44, 0.56]) {
      const [x, y] = round(r, f, 17);
      ctx.fillStyle = "rgb(28,128,116)";
      ctx.fillRect(x - 0.9, y, 1.8, 7);
      dot(x, y + 2.4, 0.6, rgb(GOLD));
    }
  },

  // our own signal tower in vermilion and white: a lattice mast through three curved roofs, a paper lantern in the heart
  beacon(ctx, { block, poly, path, dot, glow, ground }, night) {
    const RED: Tone = [226, 74, 44];
    const WHITE: Tone = [246, 242, 234];
    ground(18);
    block(0, 0, 0.62, 0.62, 0, 2.4, [178, 180, 184]);
    block(0, 0, 0.52, 0.52, 2.4, 4.6, [206, 206, 206]);
    const half = (z: number) => 0.1 + 0.36 * Math.pow(1 - (z - 4) / 100, 1.7);
    const mast = (z0: number, z1: number, c: Tone) => {
      const n = Math.max(2, Math.round((z1 - z0) / 5));
      for (const back of [true, false]) {
        const s = back ? -1 : 1;
        const shade = back ? 0.5 : 1;
        for (let i = 0; i < n; i++) {
          const [a, b] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
          const [wa, wb] = [half(a), half(b)];
          for (const side of [0, 1]) {
            const q = (t: number, w: number, z: number): Pt => (side ? P(s * w, t * w, z) : P(t * w, s * w, z));
            const k = shade * (side ? 0.78 : 1) * (night ? 0.95 : 1);
            path([q(-1, wa, a), q(1, wb, b)], rgb(c, k), 0.6);
            path([q(1, wa, a), q(-1, wb, b)], rgb(c, k), 0.6);
            path([q(-1, wa, a), q(1, wa, a)], rgb(c, k), 0.55);
            for (const t of [-1, 1]) path([q(t, wa, a), q(t, wb, b)], rgb(c, k * 1.05), 1.15);
          }
        }
      }
    };
    /** A roof with turned-up corners. */
    const roof = (z: number, w: number, h: number) => {
      const lip = 2.2;
      const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + lip];
      const [l, f, r, t] = [P(-w, w, z + lip), P(w, w, z + lip), P(w, -w, z + lip), P(0, 0, z + h)];
      for (const [a, b, k] of [[l, f, 1], [f, r, 0.74]] as [Pt, Pt, number][]) {
        const m = mid(a, b);
        ctx.fillStyle = rgb([44, 76, 92], (night ? 0.75 : 1.1) * k);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.quadraticCurveTo((b[0] + t[0]) / 2, (b[1] + t[1]) / 2 + 2, t[0], t[1]);
        ctx.quadraticCurveTo((a[0] + t[0]) / 2, (a[1] + t[1]) / 2 + 2, a[0], a[1]);
        ctx.fill();
        ctx.strokeStyle = rgb(GOLD, k);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]);
        ctx.stroke();
      }
      for (const c of [l, f, r]) dot(c[0], c[1], 0.7, rgb(GOLD));
    };
    mast(4.6, 30, RED);
    if (night) glow(0, -36, 24, [255, 150, 80], 0.75);
    block(0, 0, 0.36, 0.36, 30, 37, WHITE);
    for (let k = -2; k <= 2; k++) {
      const [x, y] = P(k * 0.13, 0.36, 31.4);
      poly([[x - 0.8, y - 0.4], [x + 0.8, y + 0.4], [x + 0.8, y - 4], [x - 0.8, y - 4.8]], night ? LIT : "rgb(110,150,170)");
      const [x2, y2] = P(0.36, k * 0.13, 31.4);
      poly([[x2 - 0.8, y2 + 0.4], [x2 + 0.8, y2 - 0.4], [x2 + 0.8, y2 - 4.8], [x2 - 0.8, y2 - 4]], night ? "rgb(230,170,90)" : "rgb(80,116,136)");
    }
    roof(36, 0.56, 9);
    mast(43, 56, WHITE);
    mast(56, 66, RED);
    block(0, 0, 0.24, 0.24, 66, 71, WHITE);
    roof(70, 0.42, 8);
    mast(76, 86, WHITE);
    mast(86, 94, RED);
    // the lantern
    glow(0, -99, night ? 22 : 9, [255, 170, 80], night ? 0.95 : 0.5);
    dot(0, -99, 4, night ? "rgb(255,196,104)" : "rgb(250,232,196)", 5);
    for (const d of [-3, 0, 3]) path([[-Math.sqrt(16 - d * d * 1.1), -99 + d], [Math.sqrt(16 - d * d * 1.1), -99 + d]], rgb(RED, 0.95), 0.4);
    roof(102.6, 0.2, 5);
    path([[0, -108], [0, -118]], rgb(RED), 0.8);
    dot(0, -118, 1, rgb(GOLD));
  },

  // our own tower of iron lace: four curved feet, two galleries and a glass garden under a crown of lilies
  lace(ctx, { poly, path, dot, glow, ground, block }, night) {
    const IRON: Tone = night ? [232, 180, 104] : [138, 98, 70];
    ground(22);
    const half = (z: number) => 0.075 + 0.62 * Math.exp(-z / 27);
    for (const [u, v] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) block(u, v, 0.15, 0.15, 0, 2.6, [198, 188, 170]);
    const levels = [2, 9, 16, 23, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96, 101];
    for (const s of [-1, 1]) for (let i = 0; i + 1 < levels.length; i++) {
      const [a, b] = [levels[i], levels[i + 1]];
      const [wa, wb] = [half(a), half(b)];
      const thick = Math.max(0.35, 0.95 - i * 0.035);
      for (const side of [0, 1]) {
        const q = (t: number, w: number, z: number): Pt => (side ? P(s * w, t * w, z) : P(t * w, s * w, z));
        const c = rgb(IRON, (s < 0 ? 0.55 : side ? 0.8 : 1.05));
        // the feet are four separate lattices up to the first gallery
        const bands: [number, number][] = b <= 30 ? [[-1, -0.55], [0.55, 1]] : [[-1, 1]];
        for (const [l, r] of bands) {
          for (const t of [l, r]) path([q(t, wa, a), q(t, wb, b)], c, thick * 1.25);
          path([q(l, wa, a), q(r, wb, b)], c, thick * 0.55);
          path([q(r, wa, a), q(l, wb, b)], c, thick * 0.55);
          path([q(l, wb, b), q(r, wb, b)], c, thick * 0.6);
          path([q((l + r) / 2, wa, a), q((l + r) / 2, wb, b)], c, thick * 0.35);
        }
      }
    }
    // the great arches between the feet, with a ring of lace
    for (const side of [0, 1]) for (const [k, w] of [[1, 1], [0.88, 0.5]]) {
      const pts: Pt[] = Array.from({ length: 17 }, (_, i) => {
        const a = Math.PI * (1 - i / 16);
        const z = 5 + Math.sin(a) * 20 * k;
        const t = Math.cos(a) * 0.55 * half(5) * k;
        return side ? P(half(z), t, z) : P(t, half(z), z);
      });
      path(pts, rgb(IRON, side ? 0.85 : 1.12), w);
    }
    const gallery = (z: number, w: number, h: number) => {
      block(0, 0, w, w, z, z + h, IRON);
      for (let k = -5; k <= 5; k++) {
        path([P((k / 5.5) * w, w, z + h), P((k / 5.5) * w, w, z)], night ? "rgba(255,240,190,0.9)" : "rgba(250,226,190,0.6)", 0.4);
        path([P(w, (k / 5.5) * w, z + h), P(w, (k / 5.5) * w, z)], night ? "rgba(255,220,150,0.7)" : "rgba(230,200,160,0.4)", 0.4);
      }
    };
    gallery(30, half(30) + 0.08, 3);
    gallery(60, half(60) + 0.06, 2.4);
    gallery(100, 0.16, 1.6);
    // the glass garden
    glow(0, -107, night ? 20 : 9, [150, 236, 200], night ? 0.8 : 0.4);
    ctx.fillStyle = night ? "rgba(190,255,220,0.95)" : "rgba(176,226,220,0.95)";
    ctx.beginPath();
    ctx.moveTo(-4.4, -101.6); ctx.quadraticCurveTo(-5, -111, 0, -112); ctx.quadraticCurveTo(5, -111, 4.4, -101.6); ctx.quadraticCurveTo(0, -99.4, -4.4, -101.6);
    ctx.fill();
    for (const [x, y] of [[-2, -103], [1.6, -103.4], [0, -105.6]]) dot(x, y, 1.6, "rgba(60,140,84,0.9)", 1.3);
    for (const x of [-2.6, 0, 2.6]) path([[x, -101], [x * 0.5, -111.6]], rgb(IRON, 1), 0.35);
    // the crown of lilies and the point
    for (const s of [-1, -0.4, 0.4, 1]) {
      ctx.strokeStyle = rgb(GOLD, night ? 1.05 : 0.95);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -111.6); ctx.quadraticCurveTo(s * 1, -117, s * 4.4, -117.6);
      ctx.stroke();
      dot(s * 4.4, -117.8, 0.7, "rgb(255,246,226)");
    }
    poly([[-0.8, -112], [0.8, -112], [0, -128]], rgb(GOLD, night ? 1.05 : 0.9));
    if (night) glow(0, -126, 8, [255, 236, 180], 0.9);
  },

  // the first great lighthouse: a square storey, an eight-sided one, a round one, and the fire that never went out
  lighthouse(ctx, { block, drum, poly, path, dot, glow, ground, stone }, night) {
    const LIME: Tone = [238, 226, 196];
    ground(19);
    block(0, 0, 0.72, 0.72, 0, 5, [196, 184, 156]);
    for (let k = -3; k <= 3; k++) {
      const [x, y] = P(k * 0.2, 0.72, 0);
      dot(x, y - 1.5, 1.3, "rgba(120,106,80,0.45)", 1.1);
    }
    const [w0, w1, z0, z1] = [0.45, 0.36, 5, 52];
    block(0, 0, w0, w0, z0, z1, LIME, w1, w1);
    const on = (side: 0 | 1, s: number, z: number): Pt => {
      const w = w0 + ((w1 - w0) * (z - z0)) / (z1 - z0);
      return side ? P(w, -s * w, z) : P(s * w, w, z);
    };
    for (const side of [0, 1] as const) {
      for (let z = 9; z < 52; z += 4) path([on(side, -1, z), on(side, 1, z)], "rgba(120,100,64,0.28)", 0.35);
      for (let r = 0; r < 4; r++) for (const s of [-0.45, 0.45]) {
        const z = 15 + r * 9;
        poly([on(side, s - 0.13, z), on(side, s + 0.13, z), on(side, s + 0.13, z + 4), on(side, s - 0.13, z + 4)], night ? LIT : "rgba(74,66,60,0.75)");
      }
    }
    // the gate with its blue doors
    poly([on(0, -0.24, 5), on(0, 0.24, 5), on(0, 0.24, 13), on(0, 0, 15), on(0, -0.24, 13)], rgb([38, 92, 148], night ? 0.9 : 1));
    path([on(0, 0, 5), on(0, 0, 14.6)], rgb(GOLD), 0.5);
    block(0, 0, 0.42, 0.42, 52, 54.4, LIME);
    for (const [u, v] of [[-0.38, 0.38], [0.38, 0.38], [0.38, -0.38]]) { const [x, y] = P(u, v, 54.4); path([[x, y], [x, y - 4]], rgb(GOLD), 1); dot(x, y - 4.6, 1, rgb(GOLD, 1.1)); }
    // the eight-sided storey
    const oct = (r: number, i: number, z: number): Pt => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return [Math.cos(a) * r * HW * R2, Math.sin(a) * r * HH * R2 - z]; };
    for (let i = 0; i < 4; i++) {
      const k = [0.72, 0.86, 1.04, 0.95][i];
      poly([oct(0.25, i, 54.4), oct(0.25, i + 1, 54.4), oct(0.21, i + 1, 77), oct(0.21, i, 77)], stone(LIME, k));
      const m = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (const z of [60, 69]) { const [x, y] = m(oct(0.23, i, z), oct(0.23, i + 1, z)); dot(x, y, i === 1 || i === 2 ? 0.9 : 0.5, night ? LIT : "rgba(74,66,60,0.7)", 1.7); }
    }
    drum(0.25, 0.25, 77, 78.6, LIME);
    drum(0.15, 0.14, 78.6, 91, LIME);
    drum(0.2, 0.2, 91, 92.4, LIME);
    // the fire between its columns, under a little gilded dome with a figure of the sea
    glow(0, -96, night ? 34 : 14, [255, 170, 70], night ? 0.95 : 0.6);
    for (const x of [-3.2, 3.2]) path([[x, -92], [x, -100]], rgb(LIME, 0.9), 0.9);
    ctx.fillStyle = "rgb(255,150,50)";
    ctx.beginPath(); ctx.moveTo(-2.2, -92.6); ctx.quadraticCurveTo(-2.8, -96, 0, -99.6); ctx.quadraticCurveTo(2.8, -96, 2.2, -92.6); ctx.fill();
    ctx.fillStyle = "rgb(255,236,150)";
    ctx.beginPath(); ctx.moveTo(-1.1, -92.6); ctx.quadraticCurveTo(-1.4, -95, 0, -97); ctx.quadraticCurveTo(1.4, -95, 1.1, -92.6); ctx.fill();
    ctx.fillStyle = rgb(GOLD, night ? 0.95 : 1);
    ctx.beginPath(); ctx.moveTo(-4.4, -100); ctx.quadraticCurveTo(-3.8, -104.4, 0, -104.8); ctx.quadraticCurveTo(3.8, -104.4, 4.4, -100); ctx.closePath(); ctx.fill();
    path([[0, -104.8], [0, -109]], rgb([64, 150, 140]), 1.3);
    dot(0, -110, 0.9, rgb([64, 150, 140]));
    path([[0, -107.6], [2.6, -109.4]], rgb([64, 150, 140]), 0.6);
    path([[2.4, -105], [2.8, -112]], rgb(GOLD), 0.45);
    if (night) for (const s of [-1, 1]) {
      const beam = ctx.createLinearGradient(0, 0, s * 52, 0);
      beam.addColorStop(0, "rgba(255,226,150,0.4)");
      beam.addColorStop(1, "rgba(255,226,150,0)");
      poly([[0, -97], [s * 52, -105], [s * 52, -90]], beam);
    }
  },

  // the great pyramid with its white casing still in place near the top, under a point of gold
  pyramid(_ctx, { poly, path, glow, ground, stone }, night) {
    const SAND: Tone = [226, 192, 128];
    const CASE: Tone = [246, 236, 212];
    ground(32);
    const w = 1.3;
    const H = 58;
    const q = (side: 0 | 1, s: number, t: number): Pt => { const a = w * (1 - t); return side ? P(a, -s * a, H * t) : P(s * a, a, H * t); };
    poly([P(-w - 0.1, w + 0.1, 0), P(w + 0.1, w + 0.1, 0), P(w + 0.1, -w - 0.1, 0), P(-w - 0.1, -w - 0.1, 0)], rgb([214, 188, 140], night ? 0.6 : 1));
    for (const side of [0, 1] as const) {
      const k = side ? 0.72 : 1.02;
      poly([q(side, -1, 0), q(side, 1, 0), q(side, 0, 1)], stone(SAND, k));
      for (let r = 1; r < 26; r++) {
        const t = r / 30;
        path([q(side, -1, t), q(side, 1, t)], side ? "rgba(84,56,22,0.42)" : "rgba(140,98,46,0.42)", 0.45);
        for (let c = 0; c < 9 - r / 4; c++) {
          const s = -0.94 + ((c + (r % 2) / 2) / (9 - r / 4)) * 1.9;
          if (Math.abs(s) < 0.97) path([q(side, s, t), q(side, s, t + 1 / 30)], side ? "rgba(84,56,22,0.34)" : "rgba(140,98,46,0.34)", 0.4);
        }
      }
      // the smooth casing with its broken edge
      const edge = [0.62, 0.58, 0.64, 0.6, 0.66, 0.59, 0.63];
      poly([...edge.map((t, i) => q(side, -1 + (i / 6) * 2, t)), q(side, 0, 1)], stone(CASE, side ? 0.78 : 1.04));
      poly([q(side, -1, 0.86), q(side, 1, 0.86), q(side, 0, 1)], rgb(GOLD, (side ? 0.82 : 1.1) * (night ? 0.95 : 1)));
    }
    path([P(w, w, 0), P(0, 0, H)], "rgba(255,240,200,0.6)", 0.5);
    // the way in, high on the near side, under two leaning stones
    poly([q(0, -0.1, 0.14), q(0, 0.1, 0.14), q(0, 0.1, 0.24), q(0, 0, 0.29), q(0, -0.1, 0.24)], night ? LIT : "rgba(66,44,24,0.92)");
    path([q(0, -0.16, 0.22), q(0, 0, 0.31), q(0, 0.16, 0.22)], rgb(SAND, 1.2), 1);
    if (night) glow(0, -H + 2, 18, [255, 216, 110], 0.8);
    // two small queens' pyramids and palms at the foot
    for (const [u, v] of [[-0.62, 1.52], [1.52, -0.62]]) {
      poly([P(u - 0.2, v + 0.2, 0), P(u + 0.2, v + 0.2, 0), P(u, v, 11)], stone(SAND, 1));
      poly([P(u + 0.2, v + 0.2, 0), P(u + 0.2, v - 0.2, 0), P(u, v, 11)], stone(SAND, 0.72));
    }
    for (const [u, v] of [[0.62, 1.5], [1.5, 0.5]]) {
      const [x, y] = P(u, v, 0);
      path([[x, y], [x + 0.6, y - 7]], "rgb(120,84,48)", 0.9);
      for (let k = 0; k < 6; k++) { const a = -Math.PI * (k / 5); path([[x + 0.6, y - 7], [x + 0.6 + Math.cos(a) * 2.4, y - 8 + Math.sin(a) * 1.2], [x + 0.6 + Math.cos(a) * 4, y - 6.4 + Math.sin(a) * 1.4]], rgb([70, 138, 70], night ? 0.6 : 1), 0.9); }
    }
  },

  // our own desert spire: eight petals of glass climb around a mast in a spiral and open into a star
  spire(ctx, { drum, path, dot, glow, ground, round, dim }, night) {
    const GLASS: Tone = night ? [96, 122, 176] : [150, 190, 214];
    const EDGE: Tone = [238, 226, 200];
    ground(19);
    drum(0.78, 0.78, 0, 1.6, [214, 200, 172]);
    dot(0, -1.6, 0.68 * HW * R2, night ? "rgba(70,170,200,0.9)" : "rgba(104,196,212,1)", 0.68 * HH * R2);
    drum(0.5, 0.5, 1, 3.4, EDGE);
    // the petals: round towers of different heights around the core, the far ones first
    const petals = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      return { u: Math.cos(a) * 0.27, v: Math.sin(a) * 0.27, h: 34 + ((i * 3) % 8) * 7.5, r: 0.155 };
    });
    const tower = (u: number, v: number, r: number, z0: number, z1: number) => {
      drum(r, r * 0.86, z0, z1, GLASS, EDGE, u, v);
      const [x, y] = P(u, v, 0);
      const w = r * HW * R2;
      for (let z = z0 + 3; z < z1 - 1; z += 3) {
        ctx.strokeStyle = night ? `rgba(255,222,150,${0.35 + ((z * 7) % 5) * 0.13})` : "rgba(250,248,238,0.7)";
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.ellipse(x, y - z, w * (1 - 0.14 * ((z - z0) / (z1 - z0))), w / 2, 0, 0.1, Math.PI - 0.1);
        ctx.stroke();
      }
      path([[x - w * 0.45, y - z0 + w * 0.42], [x - w * 0.4, y - z1 + w * 0.36]], "rgba(255,255,255,0.55)", 0.7);
    };
    const core = { u: 0, v: 0, h: 104, r: 0.17 };
    [...petals, core].sort((p, q) => p.u + p.v - q.u - q.v).forEach((p) => tower(p.u, p.v, p.r, 3.4, p.h));
    drum(0.11, 0.07, 104, 118, GLASS, EDGE);
    path([[0, -118], [0, -138]], rgb(EDGE, dim + 0.1), 1.1);
    // the star
    glow(0, -139, night ? 20 : 9, [255, 226, 140], night ? 1 : 0.55);
    ctx.fillStyle = rgb(GOLD, 1.08);
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 - Math.PI / 2;
      const r = k % 2 ? 1.5 : k % 4 ? 3.6 : 5.6;
      ctx.lineTo(Math.cos(a) * r, -139 + Math.sin(a) * r);
    }
    ctx.fill();
    dot(0, -139, 1.1, "rgb(255,250,226)");
    for (const f of [0.2, 0.35, 0.65, 0.8]) { const [x, y] = round(0.6, f, 1.6); path([[x, y], [x, y - 4.5]], "rgba(224,250,255,0.85)", 0.6); }
  },
};

/** Draws a monument whose foot stands at (px, py). */
export function drawMonument(ctx: CanvasRenderingContext2D, id: MonumentId, px: number, py: number, night: boolean, zoom = 1, selected = false) {
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(zoom, zoom);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (selected) {
    ctx.strokeStyle = "rgba(160,250,255,0.95)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 1, 34, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  DRAW[id](ctx, kit(ctx, night), night);
  ctx.restore();
}
