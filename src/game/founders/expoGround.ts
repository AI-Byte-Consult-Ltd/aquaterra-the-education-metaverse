/** What the land of Expo Park and Expo Hills carries besides monuments: fields, houses, the borders of the plots and the crystal bridge. */
import { BRIDGE, QUAY } from "./expoLand";
import { PARK_MID } from "./monuments";

export interface ExpoUse {
  /** Changes with everything below. */
  key: string;
  /** A tile with a house or a part of a field: from the middle of Expo Park in tiles, its height, and how to draw it at the middle of the tile. */
  spots: { dx: number; dy: number; z: number; house: boolean; draw: (ctx: CanvasRenderingContext2D, x: number, y: number) => void }[];
  /** Colour of the border on the side of world tile (x, y) towards y - 1 (along x) or x - 1. */
  border: (x: number, y: number, along: boolean) => string;
}

type At = (x: number, y: number) => { px: number; py: number };
type P = [number, number];

/** An arched footbridge of crystal, clear by day and lit from within at night. `at`: the map picture at sea level. */
export function drawCrystalBridge(ctx: CanvasRenderingContext2D, at: At, night: boolean) {
  const { from, to } = BRIDGE;
  const len = Math.hypot(to.x - from.x, to.y - from.y), ux = (to.x - from.x) / len, uy = (to.y - from.y) / len;
  const HALF = 0.62, RISE = 24, N = 16;
  /** Along the bridge 0..1, across it -1..1, and height over its deck. */
  const deck = (u: number) => QUAY - 0.5 + RISE * Math.sin(Math.PI * u) ** 0.85;
  const q = (u: number, v: number, z: number): P => {
    const { px, py } = at(PARK_MID.x + from.x + ux * len * u - uy * HALF * v, PARK_MID.y + from.y + uy * len * u + ux * HALF * v);
    return [px, py - z];
  };
  const poly = (pts: P[], fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
  };
  const line = (pts: P[], c: string, w: number) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.stroke();
  };
  const us = Array.from({ length: N + 1 }, (_, i) => i / N);
  // the side of the bridge that is farther from the viewer is drawn first
  const back = q(0.5, -1, 0)[1] < q(0.5, 1, 0)[1] ? -1 : 1;
  const TINT = [[196, 246, 255], [226, 236, 255], [214, 255, 246], [240, 226, 255]];
  const glass = (i: number, a: number, k = 1) => `rgba(${TINT[i % TINT.length].map((v) => Math.round(v * k)).join(",")},${a})`;
  /** A cut crystal standing on the deck or on a pier: a lit side, a dark side and a point. */
  const crystal = (u: number, v: number, foot: number, high: number, w: number, i: number) => {
    const [x, y] = q(u, v, foot), top = y - high, neck = y - high * 0.72;
    if (night) {
      const g = ctx.createRadialGradient(x, y - high * 0.6, 0, x, y - high * 0.6, high * 0.75);
      g.addColorStop(0, i % 2 ? "rgba(214,150,255,0.5)" : "rgba(110,236,255,0.55)");
      g.addColorStop(1, "rgba(110,236,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - high, y - high * 1.4, high * 2, high * 1.7);
    }
    poly([[x - w, y], [x - w, neck], [x, top], [x + w * 0.15, neck], [x + w * 0.15, y + w * 0.4]], glass(i, 0.95));
    poly([[x + w * 0.15, y + w * 0.4], [x + w * 0.15, neck], [x, top], [x + w, neck], [x + w, y]], night ? glass(i, 0.9, 0.72) : `rgba(${i % 2 ? "150,170,236" : "116,196,232"},0.92)`);
    line([[x - w * 0.45, y - high * 0.1], [x - w * 0.45, neck]], "rgba(255,255,255,0.95)", Math.max(0.35, w * 0.22));
  };
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // its light on the ground and the water
  poly([...us.map((u) => q(u, -1, 0)), ...[...us].reverse().map((u) => q(u, 1, 0))], night ? "rgba(90,220,255,0.2)" : "rgba(20,60,90,0.2)");
  /** One glass wall under the deck, from the deck down to a flatter arch. */
  const wall = (v: number) => {
    for (let i = 0; i < N; i++) {
      const [a, b] = [us[i], us[i + 1]], low = (u: number) => Math.max(0, deck(u) - 5 - 5 * Math.abs(u - 0.5) * 2);
      poly([q(a, v, deck(a)), q(b, v, deck(b)), q(b, v, low(b)), q(a, v, low(a))], night ? glass(i, 0.6, 0.8) : i % 2 ? "rgba(132,206,240,0.72)" : "rgba(172,226,248,0.72)");
      line([q(a, v, deck(a)), q(b, v, low(b))], "rgba(255,255,255,0.55)", 0.4);
    }
  };
  const rail = (v: number) => {
    line(us.map((u) => q(u, v, deck(u) + 4.6)), night ? "rgba(200,250,255,0.95)" : "rgba(255,255,255,0.95)", 0.8);
    us.forEach((u, i) => i % 2 === 0 && crystal(u, v, deck(u), 6.4, 0.95, i / 2));
  };
  const spires = (v: number) => {
    for (const [i, u] of [0.27, 0.73].entries()) {
      const tip = q(u, v, deck(u) + 30);
      for (const d of [-0.24, -0.16, -0.08, 0.08, 0.16, 0.24]) line([tip, q(u + d, v, deck(u + d) + 1)], night ? "rgba(170,240,255,0.7)" : "rgba(226,248,255,0.85)", 0.4);
      crystal(u, v, deck(u) - 4, 38, 2.5, i + (v > 0 ? 1 : 0));
    }
  };
  wall(back);
  spires(back);
  rail(back);
  if (night) {
    ctx.shadowColor = "rgba(110,236,255,0.9)";
    ctx.shadowBlur = 14;
  }
  for (let i = 0; i < N; i++) {
    const [a, b] = [us[i], us[i + 1]];
    poly([q(a, -1, deck(a)), q(b, -1, deck(b)), q(b, 1, deck(b)), q(a, 1, deck(a))], night ? glass(i, 0.72, 0.9) : glass(i, 0.8));
    poly([q(a, -1, deck(a)), q(b, -1, deck(b)), q(a, 1, deck(a))], "rgba(255,255,255,0.3)");
  }
  ctx.shadowBlur = 0;
  wall(-back);
  spires(-back);
  rail(-back);
  ctx.restore();
}
