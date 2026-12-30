/**
 * Vehicles, boats and the classic decor, drawn with light, volume and small details: they stand on plots and
 * are the pictures of the shops. Local units as in sprites.ts: ground at y = 0, facing right; each returns its top.
 */
import { bobbing, body, glow, line, lit, oval, pillar, poly, shadow, slab, water, wheel, type C, type ThingLook } from "./thingParts";

const GLASS = "#8fd3f4";
/** Window glass with a slanted gleam across it. */
const glass = (ctx: C, x0: number, y0: number, x1: number, y1: number) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#d8f3ff");
  g.addColorStop(0.45, GLASS);
  g.addColorStop(0.5, "#eefaff");
  g.addColorStop(0.58, "#5fb0dc");
  g.addColorStop(1, "#2f7fb3");
  ctx.fillStyle = g;
  ctx.fill();
};
const rect = (ctx: C, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 0) => {
  ctx.fillStyle = c;
  if (!r) return ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};
/** Wheel arch: the dark hollow a wheel sits in. */
const arch = (ctx: C, x: number, r: number) => {
  ctx.fillStyle = "#141b2e";
  ctx.beginPath();
  ctx.arc(x, -r + 0.2, r + 1, Math.PI, 0);
  ctx.fill();
};
/** Hull of a boat: painted sides, a dark waterline, a light rail on top. */
const hull = (ctx: C, l: number, r: number, y: number, bow: number, paint: string | CanvasGradient, keel: string, rail: string) => {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(l, y);
    ctx.quadraticCurveTo((l + r) / 2, y + 2.2, r, y - bow);
    ctx.quadraticCurveTo(r - 4, 0.6, r - 11, 2.4);
    ctx.lineTo(l + 4, 2.4);
    ctx.quadraticCurveTo(l, 1, l, y);
    ctx.closePath();
  };
  path();
  ctx.fillStyle = paint;
  ctx.fill();
  ctx.save();
  path();
  ctx.clip();
  rect(ctx, keel, l, -0.6, r - l, 4);
  rect(ctx, "rgba(255,255,255,0.85)", l, -1.5, r - l, 0.9);
  rect(ctx, "rgba(255,255,255,0.2)", l, y, r - l, 2.6);
  ctx.restore();
  ctx.strokeStyle = rail;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(l, y);
  ctx.quadraticCurveTo((l + r) / 2, y + 2.2, r, y - bow);
  ctx.stroke();
};
const leaf = (ctx: C, x: number, y: number, a: number, len: number, color: string) => {
  const tx = x + Math.cos(a) * len;
  const ty = y + Math.sin(a) * len * 0.55 + len * 0.42;
  const mx = x + Math.cos(a) * len * 0.55;
  const my = y + Math.sin(a) * len * 0.75 - len * 0.22;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx, my - 1.5, tx, ty);
  ctx.quadraticCurveTo(mx, my + 1.9, x, y);
  ctx.fill();
  ctx.strokeStyle = "rgba(220,255,190,0.55)";
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx, my + 0.1, tx, ty);
  ctx.stroke();
};
const flower = (ctx: C, x: number, y: number, r: number, color: string) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - 1.57;
    const px = x + Math.cos(a) * r * 0.62;
    const py = y + Math.sin(a) * r * 0.62;
    ctx.moveTo(px + r * 0.52, py);
    ctx.arc(px, py, r * 0.52, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = "#fff3a8";
  oval(ctx, x, y, r * 0.34);
  ctx.fill();
};

export const FINE: Record<string, (ctx: C, time: number, look: ThingLook) => number> = {
  scooter(ctx, time, { hue, moving }) {
    shadow(ctx, 12);
    const paint = body(ctx, hue, -13, -3);
    // exhaust and rear box
    line(ctx, "#94a3b8", 1.2, -4, -2.6, -11.5, -3.4);
    rect(ctx, `hsl(${hue},70%,30%)`, -12.4, -14.6, 5.4, 4, 0.9);
    rect(ctx, "rgba(255,255,255,0.35)", -11.8, -14, 4.2, 0.8, 0.3);
    wheel(ctx, -7, 3.3, moving && time);
    wheel(ctx, 8, 3.3, moving && time);
    // rear body, floor and front shield in one sweep
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.moveTo(-11.5, -5.2);
    ctx.bezierCurveTo(-12, -10.5, -7, -11.4, -2.4, -10.4);
    ctx.quadraticCurveTo(-0.4, -8.6, -0.6, -4.8);
    ctx.lineTo(2.6, -4.8);
    ctx.quadraticCurveTo(4, -9, 5, -14.6);
    ctx.quadraticCurveTo(6.6, -15, 7.2, -13.6);
    ctx.lineTo(6.2, -4.6);
    ctx.quadraticCurveTo(5.4, -2.6, 3.4, -2.7);
    ctx.lineTo(-3, -2.7);
    ctx.quadraticCurveTo(-7, -8, -11.5, -5.2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-10.4, -7.4);
    ctx.quadraticCurveTo(-8, -10.3, -3.4, -9.4);
    ctx.stroke();
    // front mudguard
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.arc(8, -3.3, 4.3, Math.PI * 1.05, Math.PI * 1.8);
    ctx.lineTo(8, -5.4);
    ctx.fill();
    rect(ctx, "#5b3420", -10.2, -12.6, 8.6, 2.3, 1.1);
    rect(ctx, "rgba(255,255,255,0.3)", -9.4, -12.3, 6.8, 0.6, 0.3);
    line(ctx, "#334155", 1.1, 5.8, -14, 5.2, -17.4, 2.8, -17.8);
    glow(ctx, 7.6, -14.6, 3, "255,240,170");
    oval(ctx, 7.1, -14.6, 1.3);
    ctx.fillStyle = "#fff4bf";
    ctx.fill();
    return -18;
  },
  car(ctx, time, { hue, moving }) {
    shadow(ctx, 19);
    const paint = body(ctx, hue, -20, -2.5);
    // roof and pillars first, glass on them
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.moveTo(-13.5, -11.4);
    ctx.bezierCurveTo(-11, -20.6, -4, -20.4, 0, -20.4);
    ctx.bezierCurveTo(6, -20.4, 9, -16, 11.6, -11.4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11.4, -11.6);
    ctx.bezierCurveTo(-9.6, -18.4, -5.6, -18.8, -2.4, -18.8);
    ctx.lineTo(-2.4, -11.6);
    glass(ctx, -11, -18, -2, -11);
    ctx.beginPath();
    ctx.moveTo(-1, -18.8);
    ctx.bezierCurveTo(4.4, -18.8, 6.6, -15.6, 9, -11.6);
    ctx.lineTo(-1, -11.6);
    glass(ctx, -1, -18.6, 9, -11);
    // body
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.moveTo(-17.6, -4);
    ctx.quadraticCurveTo(-19, -11.6, -13, -12.2);
    ctx.lineTo(10, -12.2);
    ctx.quadraticCurveTo(18.6, -11.4, 18.8, -5);
    ctx.quadraticCurveTo(18.8, -3, 17, -3);
    ctx.lineTo(-16.6, -3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-15.4, -10.6);
    ctx.quadraticCurveTo(-4, -11.4, 11, -10.8);
    ctx.stroke();
    line(ctx, "rgba(10,20,50,0.35)", 0.5, -1.7, -11.6, -1.7, -4.2);
    rect(ctx, "#f1f5f9", 0, -9.4, 2.6, 0.8, 0.4);
    rect(ctx, "#f1f5f9", -9, -9.4, 2.6, 0.8, 0.4);
    // chrome bumpers and lamps
    rect(ctx, "#cbd5e1", -18.6, -5.4, 4, 1.6, 0.8);
    rect(ctx, "#cbd5e1", 15.4, -5.4, 4, 1.6, 0.8);
    glow(ctx, 17.4, -8.6, 3.4, "255,240,170");
    oval(ctx, 16.8, -8.6, 1.5, 1.7);
    ctx.fillStyle = "#fff4bf";
    ctx.fill();
    rect(ctx, "#ef4444", -18, -9.6, 1.6, 2.6, 0.6);
    for (const x of [-10, 10.6]) {
      arch(ctx, x, 3.9);
      wheel(ctx, x, 3.9, moving && time);
    }
    return -21;
  },
  truck(ctx, time, { hue, moving }) {
    shadow(ctx, 24);
    rect(ctx, "#334155", -21, -5.4, 42, 2.4);
    // cargo box with a painted wave of the owner's colour
    const box = ctx.createLinearGradient(0, -23, 0, -5);
    box.addColorStop(0, "#ffffff");
    box.addColorStop(1, "#cfd8e6");
    rect(ctx, box, -23, -23, 30, 18, 1.4);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-23, -23, 30, 18, 1.4);
    ctx.clip();
    ctx.fillStyle = `hsl(${hue},85%,55%)`;
    ctx.beginPath();
    ctx.moveTo(-23, -9);
    ctx.bezierCurveTo(-14, -17, -7, -3, 7, -14);
    ctx.lineTo(7, -5);
    ctx.lineTo(-23, -5);
    ctx.fill();
    ctx.fillStyle = `hsl(${hue},85%,72%)`;
    ctx.beginPath();
    ctx.moveTo(-23, -11.4);
    ctx.bezierCurveTo(-14, -19.4, -7, -5.4, 7, -16.4);
    ctx.lineTo(7, -14);
    ctx.bezierCurveTo(-7, -3, -14, -17, -23, -9);
    ctx.fill();
    ctx.restore();
    rect(ctx, "rgba(100,116,139,0.55)", -23, -23, 30, 1.1, 0.5);
    // cab
    ctx.fillStyle = body(ctx, hue, -19, -4);
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.lineTo(8, -18);
    ctx.quadraticCurveTo(8.2, -19.4, 10, -19.4);
    ctx.lineTo(15.6, -19.4);
    ctx.quadraticCurveTo(17.4, -19.2, 18.6, -16);
    ctx.lineTo(20.6, -11);
    ctx.quadraticCurveTo(22.8, -10.4, 22.8, -8);
    ctx.lineTo(22.8, -4);
    ctx.closePath();
    ctx.fill();
    poly(ctx, 10.4, -17.4, 15.6, -17.4, 18.6, -11.2, 10.4, -11.2);
    glass(ctx, 10, -17, 19, -11);
    line(ctx, "rgba(10,20,50,0.35)", 0.5, 15.4, -10.6, 15.4, -5);
    rect(ctx, "#f1f5f9", 11, -9.6, 2.6, 0.8, 0.4);
    rect(ctx, "#cbd5e1", 18.6, -4.8, 5, 1.8, 0.8);
    glow(ctx, 22.4, -7.4, 3, "255,240,170");
    rect(ctx, "#fff4bf", 20.8, -8.6, 2, 2.2, 0.6);
    for (const x of [-16, -7.6, 15]) {
      arch(ctx, x, 3.8);
      wheel(ctx, x, 3.8, moving && time);
    }
    return -24;
  },
  jet(ctx) {
    shadow(ctx, 26, 3);
    for (const x of [-9, 14]) {
      line(ctx, "#64748b", 1, x, -7, x, -1.6);
      oval(ctx, x, -1.6, 1.6);
      ctx.fillStyle = "#111827";
      ctx.fill();
    }
    // far wing
    poly(ctx, 0, -12, -7, -20, -3.4, -20, 7, -12);
    ctx.fillStyle = "#94a3b8";
    ctx.fill();
    // tail
    poly(ctx, -24, -10, -29, -23, -23.4, -23, -14, -12.6);
    const tail = ctx.createLinearGradient(-29, -23, -14, -11);
    tail.addColorStop(0, "#22d3ee");
    tail.addColorStop(1, "#1d4ed8");
    ctx.fillStyle = tail;
    ctx.fill();
    // fuselage
    const g = ctx.createLinearGradient(0, -15, 0, -5);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#eef3fa");
    g.addColorStop(1, "#a9b8ce");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-26, -11);
    ctx.quadraticCurveTo(-20, -15, -11, -15);
    ctx.lineTo(15, -15);
    ctx.quadraticCurveTo(25, -14.4, 28, -9.2);
    ctx.quadraticCurveTo(25, -5.4, 16, -5.4);
    ctx.lineTo(-12, -5.4);
    ctx.quadraticCurveTo(-20, -6.4, -26, -11);
    ctx.fill();
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.moveTo(-23, -9.2);
    ctx.lineTo(27.6, -8.6);
    ctx.quadraticCurveTo(27, -7.6, 26, -7.4);
    ctx.lineTo(-19.4, -7.6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(19, -13.6);
    ctx.quadraticCurveTo(23, -13, 24.6, -10.8);
    ctx.lineTo(19.4, -10.8);
    ctx.closePath();
    glass(ctx, 18, -14, 25, -10);
    for (let x = -10; x < 16; x += 3.6) rect(ctx, "#2b4a73", x, -13, 2, 2.3, 0.9);
    // near wing and engine
    rect(ctx, "#dbe4f0", -8.4, -4.4, 7.4, 3.2, 1.5);
    rect(ctx, "#334155", -2.2, -4.2, 1.4, 2.8, 0.7);
    poly(ctx, 5, -7.6, -10, 0.4, -14.4, 0.4, -6, -7.6);
    lit(ctx, "#cbd5e1", -14, 5);
    poly(ctx, -10, 0.4, -14.4, 0.4, -13.4, -0.8, -8, -0.8);
    ctx.fillStyle = "#22d3ee";
    ctx.fill();
    return -24;
  },
  dinghy(ctx, time, look) {
    water(ctx, time, 14);
    bobbing(ctx, time, look);
    // far side and the inside of the boat
    ctx.fillStyle = "#5f3212";
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.quadraticCurveTo(0, -9.2, 14, -8);
    ctx.quadraticCurveTo(2, -3, -13, -6);
    ctx.fill();
    for (const x of [-7, 1.5]) rect(ctx, "#e0a765", x, -7, 3, 2.6, 0.4);
    // planked side
    const side = () => {
      ctx.beginPath();
      ctx.moveTo(-13, -6);
      ctx.quadraticCurveTo(1, -3.2, 14, -8);
      ctx.quadraticCurveTo(11.6, 0.8, 6, 2);
      ctx.lineTo(-9, 2);
      ctx.quadraticCurveTo(-13, 0, -13, -6);
      ctx.closePath();
    };
    side();
    const w = ctx.createLinearGradient(0, -7, 0, 2);
    w.addColorStop(0, "#d98a3d");
    w.addColorStop(1, "#8a4a17");
    ctx.fillStyle = w;
    ctx.fill();
    ctx.save();
    side();
    ctx.clip();
    ctx.strokeStyle = "rgba(70,32,8,0.55)";
    ctx.lineWidth = 0.5;
    for (const d of [2.1, 4.2]) {
      ctx.beginPath();
      ctx.moveTo(-13, -6 + d);
      ctx.quadraticCurveTo(1, -3.2 + d, 14, -8 + d);
      ctx.stroke();
    }
    rect(ctx, "#1d4e6b", -14, 0.6, 30, 3);
    ctx.restore();
    ctx.strokeStyle = "#f4cf96";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.quadraticCurveTo(1, -3.2, 14, -8);
    ctx.stroke();
    // oar
    line(ctx, "#f0c987", 1, 4, -9.6, -8.4, 0.6);
    oval(ctx, -9.6, 1.4, 2.4, 1.1, -0.68);
    ctx.fillStyle = "#e8b468";
    ctx.fill();
    return -11;
  },
  trawler(ctx, time, look) {
    water(ctx, time, 23);
    bobbing(ctx, time, look);
    // mast, boom, net
    line(ctx, "#475569", 1.3, -9, -8, -9, -28);
    line(ctx, "#475569", 0.9, -9, -26.6, -19, -13);
    line(ctx, "rgba(71,85,105,0.8)", 0.5, -9, -27.4, 5, -19.6);
    ctx.fillStyle = "rgba(45,160,150,0.85)";
    ctx.beginPath();
    ctx.moveTo(-19, -13);
    ctx.quadraticCurveTo(-13, -17, -9.6, -24);
    ctx.quadraticCurveTo(-10, -13, -13, -8);
    ctx.lineTo(-18.6, -8);
    ctx.fill();
    poly(ctx, -9, -28, -3.4, -26.4, -9, -24.8);
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    // wheelhouse
    rect(ctx, "#f8fafc", 1, -18.6, 14, 11.6, 1);
    rect(ctx, "rgba(30,50,90,0.16)", 10.6, -18.6, 4.4, 11.6, 1);
    rect(ctx, `hsl(${look.hue},75%,45%)`, -0.4, -20.4, 16.8, 2.4, 1);
    for (const x of [2.6, 7]) {
      ctx.beginPath();
      ctx.roundRect(x, -16.6, 3.6, 4, 0.6);
      glass(ctx, x, -17, x + 4, -12);
    }
    ctx.beginPath();
    ctx.roundRect(11.6, -16.6, 2.4, 4, 0.6);
    glass(ctx, 11, -17, 14, -12);
    rect(ctx, "#f97316", 4.4, -24.6, 3.6, 4.4, 0.5);
    rect(ctx, "#1f2937", 4.2, -25.6, 4, 1.4, 0.4);
    // catch on the deck
    rect(ctx, "#c98a4a", -6, -10.6, 5, 4, 0.4);
    rect(ctx, "#8fc7e8", -5.4, -11.6, 3.8, 1.4, 0.6);
    hull(ctx, -21, 23, -8, 4, body(ctx, look.hue, -10, 2), "#b3322c", "#f8fafc");
    for (const x of [-12, -3]) {
      oval(ctx, x, -3.4, 1.7);
      ctx.strokeStyle = "#1f2937";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    return -29;
  },
  explorer(ctx, time, look) {
    water(ctx, time, 27);
    bobbing(ctx, time, look);
    // crane with a small yellow submarine
    line(ctx, "#f59e0b", 1.5, -13, -9, -16, -21, -23, -17);
    line(ctx, "#334155", 0.4, -22.6, -17, -20.6, -13.6);
    oval(ctx, -19, -11.6, 4, 2.6);
    lit(ctx, "#facc15", -23, -15);
    oval(ctx, -17.6, -12, 1.2);
    glass(ctx, -19, -13, -16, -11);
    // two decks and the bridge
    rect(ctx, "#eef3f9", -10, -17, 26, 9, 1);
    rect(ctx, "#ffffff", -6, -24, 17, 7.6, 1);
    rect(ctx, "rgba(30,50,90,0.15)", -10, -17.2, 26, 1.4);
    rect(ctx, "#f97316", -7, -25.6, 19, 2, 0.8);
    for (let x = -8; x < 14; x += 4.2) {
      oval(ctx, x + 1, -12.8, 1.3);
      glass(ctx, x, -14, x + 2, -11);
    }
    ctx.beginPath();
    ctx.roundRect(-4.6, -22, 14.4, 3.2, 0.8);
    glass(ctx, -5, -22, 10, -18);
    line(ctx, "#64748b", 0.9, 1, -25.6, 1, -32);
    oval(ctx, 1, -30.4, 3, 1.1, 0.3);
    ctx.fillStyle = "#e2e8f0";
    ctx.fill();
    oval(ctx, 7.6, -27.4, 1.9);
    lit(ctx, "#f8fafc", 5.7, 9.5);
    hull(ctx, -24, 27, -9, 4.4, body(ctx, 216, -13, 6), "#f97316", "#dbeafe");
    line(ctx, "#94a3b8", 0.8, 19, -6, 19, -3);
    return -33;
  },
  yacht(ctx, time, look) {
    water(ctx, time, 27);
    bobbing(ctx, time, look);
    // flybridge, saloon
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(-9, -15.6);
    ctx.lineTo(-8, -20.6);
    ctx.lineTo(4, -20.6);
    ctx.lineTo(9.6, -15.6);
    ctx.fill();
    line(ctx, "#cbd5e1", 1.2, -9, -20.6, -11.4, -25.6, -5, -25.6);
    line(ctx, "#94a3b8", 0.7, -7, -25.6, -7, -29);
    poly(ctx, 3.4, -20.4, 5.4, -23, 9.4, -16.6, 7.4, -16.6);
    glass(ctx, 3, -23, 10, -16);
    const top = ctx.createLinearGradient(0, -16, 0, -8);
    top.addColorStop(0, "#ffffff");
    top.addColorStop(1, "#d7e0ec");
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(-15.6, -8);
    ctx.lineTo(-13, -16);
    ctx.lineTo(9, -16);
    ctx.quadraticCurveTo(14, -14, 20, -8.6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11.8, -14.2);
    ctx.lineTo(8.4, -14.2);
    ctx.quadraticCurveTo(11.4, -13, 14.8, -9.8);
    ctx.lineTo(-13, -9.8);
    ctx.closePath();
    const dark = ctx.createLinearGradient(-12, -14, 14, -9);
    dark.addColorStop(0, "#1e3a5f");
    dark.addColorStop(0.5, "#3f78ab");
    dark.addColorStop(0.56, "#bfe6fb");
    dark.addColorStop(0.62, "#2d5f8f");
    dark.addColorStop(1, "#16304f");
    ctx.fillStyle = dark;
    ctx.fill();
    line(ctx, "#f8fafc", 0.8, -5, -14.4, -5, -9.6);
    line(ctx, "#f8fafc", 0.8, 2.4, -14.4, 2.4, -9.6);
    const h = ctx.createLinearGradient(0, -11, 0, 2);
    h.addColorStop(0, "#ffffff");
    h.addColorStop(1, "#c3d0e2");
    hull(ctx, -24, 29, -8, 3.6, h, `hsl(${look.hue},75%,34%)`, "#c79a5b");
    line(ctx, `hsl(${look.hue},85%,52%)`, 1, -23, -4.4, 0, -3.4, 24, -6.4);
    for (const x of [-14, -8, 9, 14]) {
      oval(ctx, x, -2.6 - (x > 0 ? 0.6 : 0), 0.8);
      ctx.fillStyle = "#1e3a5f";
      ctx.fill();
    }
    // rail at the bow
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(18, -11.6);
    ctx.lineTo(27.6, -14);
    for (const x of [18, 22.6, 27.2]) {
      ctx.moveTo(x, -9.2 - (x - 18) * 0.24);
      ctx.lineTo(x, -11.6 - (x - 18) * 0.26);
    }
    ctx.stroke();
    return -29;
  },
  flag(ctx, time, { color }) {
    shadow(ctx, 6, 1.8);
    slab(ctx, -0.8, 4, 1.5, 1.8, "#94a3b8", "#dbe3ee");
    pillar(ctx, 0, -2.4, 1.3, 23, "#dfe7f1");
    oval(ctx, 0, -26.2, 1.4);
    lit(ctx, "#fbbf24", -1.4, 1.4);
    const wave = (x: number) => Math.sin(time / 260 + x / 2.6) * (0.4 + x * 0.07);
    ctx.beginPath();
    ctx.moveTo(0.6, -24.6);
    for (let x = 1; x <= 16; x += 1.5) ctx.lineTo(x, -24.6 + wave(x));
    for (let x = 16; x >= 0.6; x -= 1.5) ctx.lineTo(x, -14.6 + wave(x));
    ctx.closePath();
    ctx.fillStyle = color ?? "#ef4444";
    ctx.fill();
    const folds = ctx.createLinearGradient(0, 0, 16, 0);
    for (let i = 0; i <= 6; i++) folds.addColorStop(i / 6, i % 2 ? "rgba(255,255,255,0.3)" : "rgba(60,8,20,0.24)");
    ctx.fillStyle = folds;
    ctx.fill();
    // the wave of AquaTerra
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.2;
    for (const dy of [-1.6, 1.4]) {
      ctx.beginPath();
      for (let x = 4; x <= 12.6; x += 0.8) ctx.lineTo(x, -19.6 + dy + wave(x) + Math.sin(x * 1.45) * 0.9);
      ctx.stroke();
    }
    return -28;
  },
  flowerbed(ctx, _t, { color }) {
    shadow(ctx, 13, 4);
    slab(ctx, -1, 12, 4.4, 2.6, "#b9896a", "#d9b294");
    oval(ctx, 0, -3.8, 10.8, 3.7);
    ctx.fillStyle = "#5b3a22";
    ctx.fill();
    for (const [x, y, r, c] of [[-5.6, -5.4, 4.4, "#1f9c4a"], [5.4, -5.4, 4.6, "#1f9c4a"], [0, -6.6, 5.2, "#2fb85c"], [-2.8, -4.4, 3.6, "#43cc6f"], [3.4, -4.2, 3.4, "#43cc6f"]] as const) {
      oval(ctx, x, y, r, r * 0.72);
      ctx.fillStyle = c;
      ctx.fill();
    }
    const c = [color ?? "#f472b6", "#fde047", "#fb7185", "#c4a1ff", "#ffffff"];
    const at = [[-8.4, -6], [-5.4, -8.6], [-1.8, -10.6], [2.2, -10], [5.8, -8.4], [8.6, -5.8], [-6, -4.6], [-2.6, -6.8], [1.2, -6.4], [4.8, -5], [-1, -3.4], [2.6, -2.8]];
    at.forEach(([x, y], k) => flower(ctx, x, y, 1.9, c[k % c.length]));
    return -13;
  },
  bench(ctx, _t, { color }) {
    shadow(ctx, 13, 2.6);
    const wood = color ?? "#c47a34";
    const plank = (y: number, h: number, dx = 0) => {
      ctx.beginPath();
      ctx.roundRect(-11.5 + dx, y, 23, h, 0.6);
      ctx.fillStyle = wood;
      ctx.fill();
      rect(ctx, "rgba(255,255,255,0.32)", -11 + dx, y + 0.2, 22, 0.5);
      rect(ctx, "rgba(50,20,0,0.28)", -11.5 + dx, y + h - 0.5, 23, 0.5);
    };
    // cast iron sides with a scroll
    ctx.strokeStyle = "#27324a";
    ctx.lineWidth = 1.3;
    for (const x of [-9.6, 9.6]) {
      ctx.beginPath();
      ctx.moveTo(x - 1.6, 0);
      ctx.quadraticCurveTo(x, -3.4, x - 0.4, -6);
      ctx.lineTo(x - 0.4, -14.8);
      ctx.moveTo(x + 1.8, 0);
      ctx.quadraticCurveTo(x + 0.2, -2.6, x + 1.6, -5);
      ctx.stroke();
    }
    for (const y of [-14.6, -12, -9.4]) plank(y, 2);
    plank(-6.8, 1.6);
    plank(-5.4, 1.7, 0.7);
    ctx.beginPath();
    for (const x of [-10.4, 10.4]) {
      ctx.moveTo(x - 1, -10.4);
      ctx.quadraticCurveTo(x + 2.6, -10.6, x + 1.4, -7.4);
    }
    ctx.stroke();
    return -15;
  },
  lanterns(ctx, time, { color }) {
    shadow(ctx, 14, 2.4);
    for (const x of [-12, 12]) {
      slab2(ctx, x);
      pillar(ctx, x, -1.4, 1.7, 19, "#8a4a22");
      oval(ctx, x, -21, 1.5);
      lit(ctx, "#fbbf24", x - 1.5, x + 1.5);
    }
    ctx.strokeStyle = "#3b2a20";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-12, -19.6);
    ctx.quadraticCurveTo(0, -15.4, 12, -19.6);
    ctx.stroke();
    const paper = color ?? "#ef3d3d";
    for (const [i, x, y] of [[0, -7, -17.9], [1, 0, -17.5], [2, 7, -17.9]] as const) {
      const sway = Math.sin(time / 500 + i) * 0.4;
      line(ctx, "#3b2a20", 0.4, x, y, x + sway, y + 1.6);
      const cx = x + sway;
      const cy = y + 5;
      glow(ctx, cx, cy, 7 + Math.sin(time / 300 + i) * 0.6, "255,190,90", 0.5);
      oval(ctx, cx, cy, 3.1, 3.3);
      ctx.fillStyle = paper;
      ctx.fill();
      oval(ctx, cx, cy, 1.7, 2.9);
      ctx.fillStyle = "rgba(255,232,150,0.6)";
      ctx.fill();
      ctx.strokeStyle = "rgba(90,10,10,0.35)";
      ctx.lineWidth = 0.35;
      for (const rx of [0.9, 2.2]) {
        oval(ctx, cx, cy, rx, 3.2);
        ctx.stroke();
      }
      rect(ctx, "#fbbf24", cx - 1.3, cy - 3.8, 2.6, 0.9, 0.3);
      rect(ctx, "#fbbf24", cx - 1.3, cy + 2.8, 2.6, 0.9, 0.3);
      line(ctx, "#fbbf24", 0.7, cx, cy + 3.6, cx + sway * 0.6, cy + 6);
    }
    return -23;
  },
  palms(ctx, time) {
    shadow(ctx, 13, 3);
    oval(ctx, 0, -0.8, 10.6, 2.8);
    lit(ctx, "#f1d9a0", -10, 10, 0.2);
    for (const [x, h, bend] of [[4.6, 16, 3], [-4.6, 23, -2.6]] as const) {
      const tx = x + bend;
      // ringed trunk
      ctx.strokeStyle = "#8a5a2f";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(x, -0.8);
      ctx.quadraticCurveTo(x - bend * 0.5, -h * 0.55, tx, -h);
      ctx.stroke();
      ctx.strokeStyle = "#c9925a";
      ctx.lineWidth = 0.9;
      ctx.setLineDash([1, 1]);
      ctx.beginPath();
      ctx.moveTo(x - 0.5, -0.8);
      ctx.quadraticCurveTo(x - bend * 0.5 - 0.5, -h * 0.55, tx - 0.5, -h);
      ctx.stroke();
      ctx.setLineDash([]);
      const sway = Math.sin(time / 700 + x) * 0.06;
      for (const [i, a] of [-3, -0.15, -2.5, -0.65, -2, -1.15, -1.57].entries()) leaf(ctx, tx, -h, a + sway, 9.6 - (i > 4 ? 1.8 : 0), i % 2 ? "#23a455" : "#178a45");
      for (const [cx, cy] of [[-1, 0.6], [1, 0.8], [0, 1.5]]) {
        oval(ctx, tx + cx, -h + cy, 1.05);
        lit(ctx, "#9a5b2a", tx + cx - 1, tx + cx + 1);
      }
    }
    return -31;
  },
  fountain(ctx, time, { color }) {
    shadow(ctx, 15, 5);
    const stone = color ?? "#d3dce8";
    slab(ctx, -1, 13.6, 4.8, 3, stone, "#f3f6fa");
    oval(ctx, 0, -4.2, 11.8, 3.9);
    const w = ctx.createLinearGradient(0, -8, 0, 0);
    w.addColorStop(0, "#1c8fd0");
    w.addColorStop(1, "#6fd6f7");
    ctx.fillStyle = w;
    ctx.fill();
    const p = (time / 700) % 1;
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 0.5;
    oval(ctx, 0, -4.2, 5 + p * 5.6, 1.7 + p * 1.8);
    ctx.globalAlpha *= 1 - p * 0.7;
    ctx.stroke();
    ctx.globalAlpha /= 1 - p * 0.7;
    pillar(ctx, 0, -4.4, 3, 8, stone);
    // upper bowl
    ctx.beginPath();
    ctx.moveTo(-6.4, -13.6);
    ctx.quadraticCurveTo(-4, -9.8, 0, -9.8);
    ctx.quadraticCurveTo(4, -9.8, 6.4, -13.6);
    ctx.closePath();
    lit(ctx, stone, -6.4, 6.4);
    oval(ctx, 0, -13.6, 6.4, 2);
    ctx.fillStyle = "#f3f6fa";
    ctx.fill();
    oval(ctx, 0, -13.6, 5.2, 1.5);
    ctx.fillStyle = "#4dbcec";
    ctx.fill();
    pillar(ctx, 0, -13.4, 1.5, 4, stone);
    // water: over the rim and up from the top
    ctx.strokeStyle = "#c4eefd";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(s * 5.8, -13);
      ctx.quadraticCurveTo(s * 8.6, -11, s * 8.8, -4.4);
      ctx.moveTo(0, -17.6);
      ctx.bezierCurveTo(s * 1.2, -24 - p, s * 4.4, -21, s * 4.6, -13.8);
    }
    ctx.moveTo(0, -17.4);
    ctx.lineTo(0, -22 - p);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    for (const s of [-1, 1]) {
      oval(ctx, s * 8.8, -4.2, 1.7, 0.7);
      ctx.fill();
      oval(ctx, s * 3.2 * p, -23 + p * 5, 0.5);
      ctx.fill();
    }
    return -24;
  },
  gazebo(ctx, _t, { color }) {
    shadow(ctx, 16, 5);
    slab(ctx, -1, 14, 4.8, 2, "#b9ab98", "#e9dfd0");
    slab(ctx, -2.6, 12.4, 4.2, 1.2, "#cbbfae", "#f4ecdf");
    const tone = color ?? "#c8322f";
    for (const x of [-6, 6]) pillar(ctx, x, -6.4, 1.3, 11, "#dcd5ca");
    // railing at the back
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-11, -8.4);
    ctx.lineTo(-6, -10.4);
    ctx.lineTo(6, -10.4);
    ctx.lineTo(11, -8.4);
    ctx.stroke();
    for (const x of [-11, 11]) pillar(ctx, x, -4, 1.7, 13.4, "#ffffff");
    for (const x of [-4.4, 4.4]) pillar(ctx, x, -0.4, 1.8, 16.6, "#ffffff");
    // eight-sided roof: three faces are seen
    const eave = -17;
    poly(ctx, -14.6, eave, -5.6, eave + 2.4, 0, -28);
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fill();
    poly(ctx, -5.6, eave + 2.4, 5.6, eave + 2.4, 0, -28);
    ctx.fillStyle = tone;
    ctx.fill();
    poly(ctx, 14.6, eave, 5.6, eave + 2.4, 0, -28);
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.fillStyle = "rgba(20,10,40,0.3)";
    ctx.fill();
    ctx.strokeStyle = "rgba(60,10,20,0.35)";
    ctx.lineWidth = 0.4;
    for (const k of [0.32, 0.62]) {
      ctx.beginPath();
      ctx.moveTo(-14.6 * k, -28 + (eave + 28) * k);
      ctx.lineTo(-5.6 * k, -28 + (eave + 30.4) * k);
      ctx.lineTo(5.6 * k, -28 + (eave + 30.4) * k);
      ctx.lineTo(14.6 * k, -28 + (eave + 28) * k);
      ctx.stroke();
    }
    line(ctx, "#fff", 1.1, -14.6, eave, -5.6, eave + 2.4, 5.6, eave + 2.4, 14.6, eave);
    line(ctx, "#fbbf24", 0.9, 0, -28, 0, -31);
    oval(ctx, 0, -31, 1.1);
    lit(ctx, "#fbbf24", -1, 1);
    return -32;
  },
  statue(ctx, _t, { color }) {
    shadow(ctx, 10, 3);
    const bronze = color ?? "#5fb3a1";
    // stepped plinth with a gold plate
    ctx.beginPath();
    ctx.roundRect(-8, -2.4, 16, 2.4, 0.4);
    lit(ctx, "#aab6c6", -8, 8);
    ctx.beginPath();
    ctx.rect(-6, -10, 12, 7.6);
    lit(ctx, "#d5dde8", -6, 6);
    ctx.beginPath();
    ctx.roundRect(-6.9, -11.4, 13.8, 1.8, 0.4);
    lit(ctx, "#eef2f7", -7, 7);
    rect(ctx, "#fbbf24", -3, -7.6, 6, 2.6, 0.4);
    // robe with folds
    ctx.beginPath();
    ctx.moveTo(-4.4, -11.4);
    ctx.quadraticCurveTo(-4.4, -18, -2.9, -23.6);
    ctx.quadraticCurveTo(0, -25.4, 2.9, -23.6);
    ctx.quadraticCurveTo(4.4, -18, 4.4, -11.4);
    ctx.closePath();
    lit(ctx, bronze, -4.4, 4.4);
    ctx.strokeStyle = "rgba(10,40,50,0.4)";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (const x of [-2, 0, 2]) {
      ctx.moveTo(x * 0.6, -21);
      ctx.quadraticCurveTo(x * 1.5, -16, x * 1.2, -11.8);
    }
    ctx.stroke();
    // arms: a book, and a star held up
    line(ctx, bronze, 1.8, -2.6, -22.6, -4.8, -19, -2, -17.6);
    rect(ctx, "#f3ead2", -3.8, -19.4, 3.4, 3, 0.3);
    line(ctx, bronze, 1.8, 2.6, -22.8, 5.2, -26, 5.2, -30);
    oval(ctx, 0, -27, 2.4, 2.7);
    lit(ctx, bronze, -2.4, 2.4);
    line(ctx, "#fbbf24", 0.9, -2.4, -28.2, 0, -29, 2.4, -28.2);
    glow(ctx, 5.2, -33, 5, "255,220,110", 0.7);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 ? 1.2 : 2.9;
      ctx.lineTo(5.2 + Math.cos(a) * r, -33 + Math.sin(a) * r);
    }
    ctx.closePath();
    lit(ctx, "#fcd34d", 2.4, 8);
    return -36;
  },
  koipond(ctx, time) {
    shadow(ctx, 15, 5.4, 0.2);
    oval(ctx, 0, -2, 13.6, 5);
    const w = ctx.createRadialGradient(-3, -3, 1, 0, -2, 14);
    w.addColorStop(0, "#4fd0dc");
    w.addColorStop(1, "#0c6f93");
    ctx.fillStyle = w;
    ctx.fill();
    for (const [k, c, spot] of [[0, "#ff8a3d", "#fff"], [2.1, "#ffffff", "#ef4444"], [4.2, "#ef4444", "#ffd0a8"]] as const) {
      const a = time / 1400 + k;
      const x = Math.cos(a) * 7;
      const y = -2 + Math.sin(a) * 2.1;
      const turn = Math.atan2(Math.cos(a) * 2.1, -Math.sin(a) * 7);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(turn);
      ctx.fillStyle = c;
      oval(ctx, 0, 0, 2.3, 0.95);
      ctx.fill();
      poly(ctx, -1.8, 0, -3.6, -1, -3.2, 0, -3.6, 1);
      ctx.fill();
      oval(ctx, 0.3, -0.1, 0.8, 0.5);
      ctx.fillStyle = spot;
      ctx.fill();
      ctx.restore();
    }
    // lilies
    for (const [x, y, r] of [[-7.4, -3.4, 2.4], [-4.4, -4.6, 1.7], [7.6, -0.6, 2]] as const) {
      ctx.fillStyle = "#2fae5b";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.ellipse(x, y, r, r * 0.5, 0, 0.35, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }
    flower(ctx, -7.2, -4.2, 1.6, "#ffb3d6");
    flower(ctx, 7.6, -1.2, 1.3, "#fff");
    // stones around, the near ones over the water
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2;
      const x = Math.cos(a) * 13.8;
      const y = -1.8 + Math.sin(a) * 5;
      const r = 2 + ((k * 7) % 4) * 0.22;
      oval(ctx, x, y, r, r * 0.68);
      lit(ctx, k % 3 ? "#9aa5b1" : "#b6bec8", x - r, x + r);
    }
    // bamboo spout
    line(ctx, "#7fb24a", 1.5, 12.4, -4, 12.4, -11);
    line(ctx, "#a4cf66", 1.4, 13.6, -10.4, 7.8, -8);
    line(ctx, "#d3f3ff", 0.7, 7.8, -7.8, 7.4, -3);
    return -13;
  },
  carousel(ctx, time, { color }) {
    shadow(ctx, 18, 6);
    slab(ctx, -1.2, 16.4, 5.4, 2.6, "#b45a86", "#f9dfec");
    for (let k = 0; k < 9; k++) {
      const a = (k / 8) * Math.PI;
      oval(ctx, Math.cos(a) * 16.2, -2.4 + Math.sin(a) * 5.3, 0.65);
      ctx.fillStyle = (k + Math.floor(time / 400)) % 2 ? "#fff3b0" : "#fbbf24";
      ctx.fill();
    }
    pillar(ctx, 0, -3.6, 5, 17, "#fbe3a6");
    for (const y of [-7, -12, -17]) rect(ctx, "#e879a9", -2.5, y, 5, 1);
    const horses = [0, 1, 2, 3, 4].map((k) => ({ k, a: time / 1300 + (k * Math.PI * 2) / 5 }));
    horses.sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
    for (const { k, a } of horses) {
      const x = Math.cos(a) * 11.6;
      const y = -9 + Math.sin(a) * 3 + Math.sin(time / 260 + k * 1.7) * 1;
      const z = 0.86 + Math.sin(a) * 0.16;
      line(ctx, "#fbbf24", 0.7, x, -20.6 + Math.sin(a) * 1.4, x, y + 5);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(Math.sin(a) > 0 ? -z : z, z);
      ctx.fillStyle = ["#ffffff", "#ffe1ef", "#dff1ff", "#fff0c9", "#e9e0ff"][k];
      oval(ctx, 0, 0, 3.4, 1.8);
      ctx.fill();
      poly(ctx, 1.8, -0.4, 3.4, -4.4, 5.6, -3.4, 5.2, -2.2, 4, -2.4, 3, 1);
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(2.2, 1);
      ctx.lineTo(3.8, 3);
      ctx.moveTo(1.6, 1);
      ctx.lineTo(1.4, 3.6);
      ctx.moveTo(-2.2, 1);
      ctx.lineTo(-3.8, 3);
      ctx.stroke();
      const mane = ["#f472b6", "#60a5fa", "#f59e0b", "#34d399", "#a78bfa"][k];
      line(ctx, mane, 0.9, 3.4, -4.4, 2, -1.2);
      line(ctx, mane, 0.9, -3.2, -0.6, -4.8, 1.4);
      rect(ctx, mane, -1.4, -2, 2.6, 1.6, 0.5);
      ctx.restore();
    }
    // striped canopy with a scalloped edge
    const tone = color ?? "#e0357f";
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI - (i / n) * Math.PI;
      const a1 = Math.PI - ((i + 1) / n) * Math.PI;
      const [x0, y0, x1, y1] = [Math.cos(a0) * 17.4, -20 + Math.sin(a0) * 4, Math.cos(a1) * 17.4, -20 + Math.sin(a1) * 4];
      ctx.fillStyle = i % 2 ? "#fff6fb" : tone;
      poly(ctx, x0, y0, x1, y1, 0, -33);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x0, y0 - 0.1);
      ctx.quadraticCurveTo((x0 + x1) / 2 + 0.2, (y0 + y1) / 2 + 4.4, x1, y1 - 0.1);
      ctx.fillStyle = i % 2 ? tone : "#fff6fb";
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-17.4, -20);
    ctx.ellipse(0, -20, 17.4, 4, 0, Math.PI, 0, true);
    ctx.lineTo(0, -33);
    ctx.closePath();
    lit(ctx, "rgba(0,0,0,0)", -17, 17, 0.32);
    line(ctx, "#fbbf24", 0.8, 0, -33, 0, -37);
    poly(ctx, 0, -37.4, 4.6, -36, 0, -34.6);
    ctx.fillStyle = "#22d3ee";
    ctx.fill();
    return -38;
  },
  sculpture(ctx, time, { color }) {
    shadow(ctx, 9, 3);
    slab(ctx, -1, 7.4, 2.6, 2, "#273047", "#46526f");
    slab(ctx, -2.8, 5, 1.8, 2, "#1c2438", "#5a688a");
    const c = color ?? "#22d3ee";
    const pulse = 0.5 + 0.5 * Math.sin(time / 500);
    glow(ctx, 0, -17, 15, "150,235,255", 0.3 + pulse * 0.2);
    // a turning crystal: its four faces take the light one after another
    const turn = (time / 2600) % (Math.PI / 2);
    const y = -17.4 + Math.sin(time / 700) * 0.6;
    const pts = [0, 1, 2, 3].map((i) => {
      const a = turn + (i * Math.PI) / 2;
      return [Math.cos(a) * 6.6, y + Math.sin(a) * 1.9, Math.sin(a)] as const;
    });
    for (let i = 0; i < 4; i++) {
      const [p, q] = [pts[i], pts[(i + 1) % 4]];
      if (p[2] + q[2] <= 0) continue;
      const light = (p[0] + q[0]) / 13.2;
      for (const [tip, up] of [[y - 11, 1], [y + 10, 0]] as const) {
        poly(ctx, p[0], p[1], q[0], q[1], 0, tip);
        ctx.fillStyle = c;
        ctx.fill();
        ctx.fillStyle = light < 0 ? `rgba(255,255,255,${0.15 - light * 0.35 + up * 0.15})` : `rgba(10,20,70,${light * 0.4 + (up ? 0 : 0.15)})`;
        ctx.fill();
      }
      line(ctx, "rgba(255,255,255,0.8)", 0.4, p[0], p[1], q[0], q[1]);
    }
    // orbit rings
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(0, y, 11, 3.4, -0.35, 0.1, Math.PI - 0.1);
    ctx.stroke();
    const o = time / 900;
    oval(ctx, Math.cos(o) * 10.6, y + Math.sin(o) * 3 - Math.cos(o) * 3.6, 1.2);
    lit(ctx, "#fde68a", -10, 12);
    return -31;
  },
  beacon(ctx, time, { color }) {
    shadow(ctx, 10, 3.4);
    slab(ctx, -1, 8.4, 3, 2, "#8492a6", "#dfe6ef");
    // tapering tower with light bands
    poly(ctx, -4.8, -3, -2.6, -25, 2.6, -25, 4.8, -3);
    lit(ctx, "#f1f5fa", -4.8, 4.8);
    const c = color ?? "#22d3ee";
    const pulse = 0.5 + 0.5 * Math.sin(time / 350);
    for (const [y, w] of [[-8.4, 4.4], [-14, 3.9], [-19.6, 3.3]] as const) {
      rect(ctx, "#1d2942", -w, y, w * 2, 2, 0.3);
      rect(ctx, c, -w + 0.4, y + 0.6, w * 2 - 0.8, 0.8);
    }
    ctx.beginPath();
    ctx.roundRect(-1.5, -6.4, 3, 3.6, [1.4, 1.4, 0, 0]);
    ctx.fillStyle = "#1d2942";
    ctx.fill();
    // gallery, lamp room, dome
    ctx.beginPath();
    ctx.roundRect(-4.6, -26.4, 9.2, 1.7, 0.6);
    lit(ctx, "#33415f", -4.6, 4.6);
    glow(ctx, 0, -29.6, 11 + pulse * 3, "140,235,255", 0.65);
    rect(ctx, c, -2.6, -32, 5.2, 5.8, 0.8);
    rect(ctx, "rgba(255,255,255,0.75)", -1.2, -32, 2, 5.8, 0.6);
    ctx.beginPath();
    ctx.moveTo(-3.7, -31.8);
    ctx.quadraticCurveTo(-3, -36, 0, -36.4);
    ctx.quadraticCurveTo(3, -36, 3.7, -31.8);
    ctx.closePath();
    lit(ctx, "#33415f", -3.7, 3.7);
    line(ctx, "#fbbf24", 0.8, 0, -36, 0, -39);
    return -40;
  },
};

/** Stone foot of a lantern post. */
function slab2(ctx: C, x: number) {
  ctx.save();
  ctx.translate(x, 0);
  slab(ctx, -0.4, 2.6, 1, 1.4, "#94a3b8", "#dbe3ee");
  ctx.restore();
}
