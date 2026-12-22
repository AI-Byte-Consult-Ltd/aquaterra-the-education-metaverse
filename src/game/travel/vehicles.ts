/**
 * The vehicles of a trip, drawn around the resident: a car in their own colour
 * on the roads, a boat or a ferry on the water, a maglev train and a plane in
 * the air. The resident rides inside (seen through the glass) or stands on deck.
 *
 * Side view, facing the way of travel. Drawn in "units": about 30 units is
 * the height of an avatar on screen, so vehicles keep their size at any zoom.
 */
import type { Mode } from "./network";

export type VehicleMode = Exclude<Mode, "walk">;
export const isVehicle = (m: Mode): m is VehicleMode => m !== "walk";

/** Draws the rider with feet at world point (x, y) and size 0..1 against a standing avatar. */
export type Rider = (x: number, y: number, size: number) => void;

export interface VehicleState {
  /** 1 = moving right on screen, -1 = left. */
  facing: number;
  /** 0..1: height of a flight. */
  lift: number;
  /** Nose up (+) or down (-), radians: climbing and landing. */
  pitch: number;
  hue: number;
  label?: string;
  /** Size of one vehicle unit, when not the traveller's own size. */
  unit?: number;
}

type C = CanvasRenderingContext2D;

/** Screen units of one vehicle unit at zoom `scale` (same as the avatars). */
export const unitAt = (scale: number) => Math.max(14, Math.min(26, 12 + 7 * scale)) / scale / 15;

/** How high a flight goes at lift 1, in world screen units at zoom `scale`. */
export const flightHeight = (scale: number) => 90 / scale;

/** Draw a vehicle standing on world point (px, py) with its rider. */
export function drawVehicle(ctx: C, mode: VehicleMode, px: number, py: number, scale: number, time: number, st: VehicleState, rider: Rider) {
  const u = st.unit ?? unitAt(scale) * (mode === "ferry" ? 1.75 : mode === "plane" ? 1.5 : 1.55);
  const f = st.facing >= 0 ? 1 : -1;
  const air = mode === "plane" ? st.lift * flightHeight(scale) : 0;
  if (mode === "plane") groundShadow(ctx, px, py, u, st.lift);
  const base = ctx.getTransform();
  ctx.save();
  ctx.translate(px, py - air);
  if (mode === "plane") ctx.rotate(-st.pitch * f);
  ctx.scale(f * u, u);
  // local unit point -> world point, for the rider (drawn unflipped so its label reads)
  const local = ctx.getTransform();
  const at = (x: number, y: number) => {
    const p = local.transformPoint(new DOMPoint(x, y));
    const inv = base.inverse().transformPoint(p);
    return { x: inv.x, y: inv.y };
  };
  const ride = (x: number, y: number, size: number, clip?: (c: C) => void) => {
    const p = at(x, y);
    ctx.save();
    if (clip) {
      ctx.beginPath();
      clip(ctx);
      ctx.clip();
    }
    ctx.setTransform(base);
    rider(p.x, p.y, size * (u / unitAt(scale)));
    ctx.restore();
  };
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const top = DRAW[mode](ctx, time, st.hue, ride);
  ctx.restore();
  if (st.label) pill(ctx, at, top, scale, st.hue, st.label, base);
}

type Ride = (x: number, y: number, size: number, clip?: (c: C) => void) => void;

/** Each draws in local units (ground at y = 0, facing right) and returns the top y, for the name. */
const DRAW: Record<VehicleMode, (ctx: C, time: number, hue: number, ride: Ride) => number> = {
  car: drawCar,
  boat: drawBoat,
  ferry: drawFerry,
  train: drawTrain,
  plane: drawPlane,
};

function drawCar(ctx: C, time: number, hue: number, ride: Ride): number {
  const bob = Math.sin(time / 90) * 0.25;
  shadow(ctx, 0, 0, 19, 2.6, 0.3);
  // dust / speed lines behind
  speedLines(ctx, -19, -7, time, 0.35);
  ctx.translate(0, bob);
  const cabin = (c: C) => {
    c.moveTo(-11, -11.5);
    c.bezierCurveTo(-9, -20, 2, -21, 4.5, -20.5);
    c.bezierCurveTo(7, -20, 9.5, -15, 11, -11.5);
    c.closePath();
  };
  ctx.beginPath();
  cabin(ctx);
  ctx.fillStyle = "rgba(186,230,253,0.42)";
  ctx.fill();
  ride(-1, -5.5, 0.62, cabin);
  // glass shine and frame
  ctx.beginPath();
  cabin(ctx);
  ctx.strokeStyle = `hsl(${hue},45%,22%)`;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.5, -20.6);
  ctx.lineTo(1.5, -11.5);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(4.5, -18.5);
  ctx.lineTo(8, -13);
  ctx.stroke();
  // body
  ctx.beginPath();
  ctx.moveTo(-18, -4);
  ctx.lineTo(-18, -9);
  ctx.quadraticCurveTo(-17, -12.5, -12, -12.5);
  ctx.lineTo(11, -12.5);
  ctx.quadraticCurveTo(18, -12, 19, -7.5);
  ctx.lineTo(19, -4);
  ctx.quadraticCurveTo(19, -2.5, 17, -2.5);
  ctx.lineTo(-16, -2.5);
  ctx.quadraticCurveTo(-18, -2.5, -18, -4);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -12.5, 0, -2.5);
  g.addColorStop(0, `hsl(${hue},90%,68%)`);
  g.addColorStop(0.55, `hsl(${hue},85%,48%)`);
  g.addColorStop(1, `hsl(${hue},80%,30%)`);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = `hsl(${hue},60%,20%)`;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-15, -10);
  ctx.lineTo(14, -10);
  ctx.stroke();
  // lights: a headlight beam ahead, a red tail light
  beam(ctx, 19, -7.5, 14, "255,240,180");
  dot(ctx, 18.3, -7.6, 1.2, "#fff7cc");
  dot(ctx, -17.6, -8.5, 1, "#ef4444");
  // wheels
  for (const x of [-10.5, 11]) wheel(ctx, x, -3.6, 3.7, time / 55);
  return -21;
}

function drawBoat(ctx: C, time: number, hue: number, ride: Ride): number {
  const bob = Math.sin(time / 260) * 0.9;
  wake(ctx, -16, 1, 34, time, 1);
  ctx.translate(0, bob);
  ctx.rotate(Math.sin(time / 420) * 0.05);
  ride(1, -5.5, 0.72);
  // windscreen in front of the rider
  ctx.beginPath();
  ctx.moveTo(7, -6);
  ctx.lineTo(9, -12);
  ctx.lineTo(11, -12);
  ctx.lineTo(11.5, -6);
  ctx.closePath();
  ctx.fillStyle = "rgba(186,230,253,0.55)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
  // outboard motor
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.roundRect(-19.5, -8, 3.5, 7.5, 1);
  ctx.fill();
  // hull
  ctx.beginPath();
  ctx.moveTo(-17, -6.5);
  ctx.lineTo(18, -6.5);
  ctx.quadraticCurveTo(15.5, 0.5, 9, 1.8);
  ctx.lineTo(-14.5, 1.8);
  ctx.quadraticCurveTo(-17, 0.5, -17, -6.5);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -6.5, 0, 1.8);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.5, "#e2e8f0");
  g.addColorStop(0.51, `hsl(${hue},85%,50%)`);
  g.addColorStop(1, `hsl(${hue},80%,32%)`);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "#7c4a24";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-17, -6.5);
  ctx.lineTo(18, -6.5);
  ctx.stroke();
  splash(ctx, 15, 0.5, time);
  return -26;
}

function drawFerry(ctx: C, time: number, hue: number, ride: Ride): number {
  const bob = Math.sin(time / 380) * 0.7;
  wake(ctx, -30, 1.5, 50, time, 1.5);
  ctx.translate(0, bob);
  ctx.rotate(Math.sin(time / 600) * 0.02);
  // funnel with smoke
  smoke(ctx, -14, -32, time);
  ctx.fillStyle = `hsl(${hue},80%,48%)`;
  ctx.fillRect(-17, -31, 6, 10);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-17, -32, 6, 2);
  // decks: lower cabin with a row of windows, bridge on top
  deck(ctx, -24, -21, 34, 10, 2);
  windows(ctx, -21.5, -18, 8, 3.6, 3.2, 2.4, hue);
  deck(ctx, -6, -28, 15, 7, 2);
  windows(ctx, -4, -26, 4, 3.2, 3.2, 2.6, hue);
  // the rider on the foredeck, behind the rail
  ride(20, -11, 0.8);
  // hull
  ctx.beginPath();
  ctx.moveTo(-31, -11);
  ctx.lineTo(35, -11);
  ctx.quadraticCurveTo(31, -1, 26, 1.5);
  ctx.lineTo(-28, 1.5);
  ctx.quadraticCurveTo(-31, -3, -31, -11);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -11, 0, 1.5);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.45, "#e2e8f0");
  g.addColorStop(0.46, `hsl(${hue},80%,46%)`);
  g.addColorStop(0.62, `hsl(${hue},80%,46%)`);
  g.addColorStop(0.63, "#1e293b");
  g.addColorStop(1, "#0f172a");
  ctx.fillStyle = g;
  ctx.fill();
  // portholes
  for (let x = -24; x <= 24; x += 6) dot(ctx, x, -8.4, 0.9, "#7dd3fc");
  // rail along the deck
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-30, -14);
  ctx.lineTo(33, -14);
  for (let x = -30; x <= 33; x += 3) {
    ctx.moveTo(x, -14);
    ctx.lineTo(x, -11);
  }
  ctx.stroke();
  splash(ctx, 32, 0, time);
  return -38;
}

function drawTrain(ctx: C, time: number, hue: number, ride: Ride): number {
  // a glowing guideway under a hovering maglev
  const glow = ctx.createLinearGradient(-50, 0, 42, 0);
  glow.addColorStop(0, `hsla(${hue},100%,70%,0)`);
  glow.addColorStop(0.5, `hsla(${hue},100%,70%,0.75)`);
  glow.addColorStop(1, `hsla(${hue},100%,70%,0.2)`);
  ctx.fillStyle = "rgba(15,23,42,0.55)";
  ctx.fillRect(-50, -1.2, 92, 2.2);
  ctx.fillStyle = glow;
  ctx.fillRect(-50, -1.6, 92, 0.8);
  speedLines(ctx, -44, -11, time, 0.5);
  const hover = -2 + Math.sin(time / 200) * 0.3;
  ctx.translate(0, hover);
  // carriage
  ctx.beginPath();
  ctx.roundRect(-42, -18, 34, 15, 3.5);
  ctx.fillStyle = silver(ctx, -18, -3);
  ctx.fill();
  ctx.fillStyle = `hsl(${hue},85%,52%)`;
  ctx.fillRect(-42, -8, 34, 1.6);
  windows(ctx, -39, -15.5, 5, 4.6, 5.6, 4.2, 48, true);
  // coupling
  ctx.fillStyle = "#334155";
  ctx.fillRect(-8.5, -13, 3, 6);
  // locomotive with a long nose
  const loco = (c: C) => {
    c.moveTo(-5, -3);
    c.lineTo(-5, -15);
    c.quadraticCurveTo(-5, -18, -2, -18);
    c.lineTo(17, -18);
    c.bezierCurveTo(28, -18, 36, -9, 36, -5.5);
    c.quadraticCurveTo(36, -3, 33, -3);
    c.closePath();
  };
  ctx.beginPath();
  loco(ctx);
  ctx.fillStyle = silver(ctx, -18, -3);
  ctx.fill();
  ctx.strokeStyle = "rgba(15,23,42,0.35)";
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = `hsl(${hue},85%,52%)`;
  ctx.beginPath();
  ctx.moveTo(-5, -8);
  ctx.lineTo(34, -8);
  ctx.lineTo(35.5, -6.4);
  ctx.lineTo(-5, -6.4);
  ctx.closePath();
  ctx.fill();
  // the rider's window, then the driver's glass in the nose
  const win = (c: C) => c.roundRect(5, -15.5, 10, 7, 1.8);
  ctx.beginPath();
  win(ctx);
  ctx.fillStyle = "rgba(186,230,253,0.5)";
  ctx.fill();
  ride(10, -4, 0.5, win);
  ctx.beginPath();
  win(ctx);
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(19, -16.5);
  ctx.bezierCurveTo(26, -16.5, 31, -12, 32.5, -9.5);
  ctx.lineTo(20, -9.5);
  ctx.closePath();
  ctx.fillStyle = "#0f172a";
  ctx.fill();
  ctx.strokeStyle = `hsla(${hue},100%,75%,0.9)`;
  ctx.stroke();
  beam(ctx, 36, -5, 12, "200,240,255");
  // hover glow under the cars
  ctx.fillStyle = `hsla(${hue},100%,70%,${0.35 + Math.sin(time / 120) * 0.1})`;
  ctx.fillRect(-40, -2.4, 74, 1.1);
  return -19;
}

function drawPlane(ctx: C, time: number, hue: number, ride: Ride): number {
  // far wing behind the body
  ctx.fillStyle = "#94a3b8";
  ctx.beginPath();
  ctx.moveTo(-1, -14);
  ctx.lineTo(6, -14);
  ctx.lineTo(-7, -22);
  ctx.lineTo(-11, -22);
  ctx.closePath();
  ctx.fill();
  // contrails
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 4]);
  ctx.lineDashOffset = time / 25;
  ctx.beginPath();
  ctx.moveTo(-32, -9.5);
  ctx.lineTo(-62, -9.5);
  ctx.stroke();
  ctx.setLineDash([]);
  // tail fin in the resident's colour
  ctx.fillStyle = `hsl(${hue},85%,50%)`;
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(-29, -27);
  ctx.lineTo(-24, -27);
  ctx.lineTo(-14, -14);
  ctx.closePath();
  ctx.fill();
  // fuselage
  ctx.beginPath();
  ctx.moveTo(-28, -14.5);
  ctx.lineTo(22, -14.5);
  ctx.bezierCurveTo(30, -14.5, 34, -10.5, 34, -9.5);
  ctx.bezierCurveTo(34, -7.5, 30, -5, 24, -5);
  ctx.lineTo(-23, -5);
  ctx.lineTo(-31, -12);
  ctx.closePath();
  ctx.fillStyle = silver(ctx, -14.5, -5);
  ctx.fill();
  ctx.strokeStyle = "rgba(15,23,42,0.3)";
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = `hsl(${hue},85%,50%)`;
  ctx.fillRect(-26, -8.2, 52, 1.2);
  for (let x = -18; x <= 10; x += 3.2) {
    ctx.fillStyle = "#1e3a5f";
    ctx.beginPath();
    ctx.roundRect(x, -12, 1.8, 2.2, 0.6);
    ctx.fill();
  }
  // a glass canopy with the rider inside
  const canopy = (c: C) => c.ellipse(19, -14.5, 7.5, 5, 0, Math.PI, 0);
  ctx.beginPath();
  canopy(ctx);
  ctx.fillStyle = "rgba(186,230,253,0.5)";
  ctx.fill();
  ride(19, -9.5, 0.42, canopy);
  ctx.beginPath();
  canopy(ctx);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // near wing and engine in front
  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.moveTo(1, -8);
  ctx.lineTo(10, -8);
  ctx.lineTo(-5, 5);
  ctx.lineTo(-10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(15,23,42,0.3)";
  ctx.stroke();
  ctx.fillStyle = "#475569";
  ctx.beginPath();
  ctx.ellipse(1, -2, 4.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `hsla(${hue},100%,70%,${0.6 + Math.sin(time / 60) * 0.3})`;
  ctx.beginPath();
  ctx.ellipse(-3.6, -2, 0.9, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // blinking light at the wing tip
  if ((time / 600) % 1 < 0.15) dot(ctx, -9, 5, 1.2, "#f87171");
  return -28;
}

// ---- small pieces ----

function shadow(ctx: C, x: number, y: number, rx: number, ry: number, a: number) {
  ctx.fillStyle = `rgba(0,0,0,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function groundShadow(ctx: C, px: number, py: number, u: number, lift: number) {
  const k = 1 - lift * 0.55;
  ctx.fillStyle = `rgba(0,0,0,${0.3 * k})`;
  ctx.beginPath();
  ctx.ellipse(px, py, 30 * u * k, 4 * u * k, 0, 0, Math.PI * 2);
  ctx.fill();
}

function dot(ctx: C, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function wheel(ctx: C, x: number, y: number, r: number, turn: number) {
  dot(ctx, x, y, r + 0.6, "#0f172a");
  dot(ctx, x, y, r, "#1e293b");
  dot(ctx, x, y, r * 0.5, "#cbd5e1");
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = turn + (i * Math.PI * 2) / 3;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.48, y + Math.sin(a) * r * 0.48);
  }
  ctx.stroke();
}

function beam(ctx: C, x: number, y: number, len: number, rgb: string) {
  const g = ctx.createLinearGradient(x, y, x + len, y);
  g.addColorStop(0, `rgba(${rgb},0.55)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - 0.8);
  ctx.lineTo(x + len, y - 3.5);
  ctx.lineTo(x + len, y + 3);
  ctx.lineTo(x, y + 0.8);
  ctx.closePath();
  ctx.fill();
}

function speedLines(ctx: C, x: number, y: number, time: number, a: number) {
  ctx.strokeStyle = `rgba(255,255,255,${a})`;
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 3; i++) {
    const t = ((time / 260 + i / 3) % 1);
    const xx = x - t * 10;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath();
    ctx.moveTo(xx, y + i * 2.5);
    ctx.lineTo(xx - 5, y + i * 2.5);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Foam behind a hull: a widening V of white on the water. */
function wake(ctx: C, x: number, y: number, len: number, time: number, w: number) {
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.moveTo(x + 4, y - 1);
  ctx.lineTo(x - len, y - 3 * w - 1);
  ctx.lineTo(x - len, y + 3 * w + 1);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const t = ((time / 700 + i / 4) % 1);
    ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - t)})`;
    ctx.beginPath();
    ctx.ellipse(x - t * len, y, 1.2 + t * 3 * w, 0.5 + t * 0.8 * w, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function splash(ctx: C, x: number, y: number, time: number) {
  for (let i = 0; i < 3; i++) {
    const t = ((time / 380 + i / 3) % 1);
    ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(x - t * 4, y - Math.sin(t * Math.PI) * 2.5, 0.7 + t * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function smoke(ctx: C, x: number, y: number, time: number) {
  for (let i = 0; i < 4; i++) {
    const t = ((time / 900 + i / 4) % 1);
    ctx.fillStyle = `rgba(226,232,240,${0.55 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(x - t * 12, y - t * 7, 1.5 + t * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function deck(ctx: C, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, [r, r, 0, 0]);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = g;
  ctx.fill();
}

function windows(ctx: C, x: number, y: number, n: number, gap: number, w: number, h: number, hue: number, warm = false) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = warm ? `hsla(${hue},95%,75%,0.95)` : `hsl(${hue},70%,30%)`;
    ctx.beginPath();
    ctx.roundRect(x + i * gap, y, Math.min(w, gap - 0.6), h, 0.6);
    ctx.fill();
  }
}

function silver(ctx: C, y0: number, y1: number) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.6, "#e2e8f0");
  g.addColorStop(1, "#94a3b8");
  return g;
}

/** The rider's name above the vehicle. */
function pill(ctx: C, at: (x: number, y: number) => { x: number; y: number }, top: number, scale: number, hue: number, text: string, base: DOMMatrix) {
  const k = 1 / scale;
  const p = at(0, top);
  ctx.save();
  ctx.setTransform(base);
  ctx.font = `700 ${11 * k}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 10 * k;
  const ly = p.y - 11 * k;
  ctx.fillStyle = "rgba(8,16,36,0.82)";
  ctx.beginPath();
  ctx.roundRect(p.x - w / 2, ly - 8 * k, w, 16 * k, 8 * k);
  ctx.fill();
  ctx.fillStyle = `hsl(${hue},100%,85%)`;
  ctx.fillText(text, p.x, ly + 0.5 * k);
  ctx.restore();
}
