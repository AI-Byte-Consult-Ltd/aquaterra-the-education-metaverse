/**
 * What residents own, drawn on their plots: parked vehicles, boats at the pier and decor pieces.
 * Side view like the travel vehicles (src/game/travel/vehicles.ts): local units, ground at y = 0,
 * facing right. Sized to the world so a car takes about half a tile, never smaller than a few
 * pixels on screen.
 */
import { BULBS, drawFir } from "../winter/draw";
import { drawDawnStar, drawGoldLantern, drawGoldLight } from "../hundred/art";
import { FINE } from "./fineThings";
import { body, dust, shadow, type C, type ThingLook } from "./thingParts";

export type { ThingLook };

export const VEHICLE_KINDS = ["scooter", "car", "truck", "jet", "sleigh"] as const;
export const BOAT_KINDS = ["yacht", "dinghy", "trawler", "explorer"] as const;
export const DECOR_KINDS = ["flag", "flowerbed", "bench", "lanterns", "palms", "fountain", "gazebo", "statue", "koipond", "carousel", "sculpture", "beacon", "snowman", "icerink", "newyeartree", "frostfir", "garlandarch", "fireflytree", "kitchengarden", "icelantern", "rosearch", "cherrytree", "goldlight", "goldlantern", "dawnstar"] as const;

/** World units of one sprite unit at zoom `scale`. */
export const thingUnit = (scale: number) => Math.max(0.5, 0.62 / scale);

/**
 * The same for a vehicle on the road: all kinds share one scale, so a truck is always bigger than a
 * car, and it stays easy to find on a map zoomed out.
 */
export const roadUnit = (scale: number) => Math.max(0.5, 1 / scale);

export function drawThing(ctx: C, kind: string, px: number, py: number, scale: number, time: number, look: ThingLook) {
  const u = look.unit ?? thingUnit(scale);
  ctx.save();
  ctx.translate(px, py);
  if (look.dim) ctx.globalAlpha = 0.85;
  if (look.selected) {
    ctx.strokeStyle = "rgba(160,250,255,0.95)";
    ctx.lineWidth = 1.6 / scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * u, 7 * u, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.scale((look.facing ?? 1) >= 0 ? u : -u, u);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (look.moving && ROAD.has(kind)) dust(ctx, time, kind === "scooter" ? -10 : kind === "car" ? -17 : -21);
  const top = (SPRITES[kind] ?? drawCrate)(ctx, time, look);
  ctx.restore();
  if (look.ready) badge(ctx, px, py + top * u, scale, time);
}

function badge(ctx: C, x: number, y: number, scale: number, time: number) {
  const k = 1 / scale;
  const bob = Math.sin(time / 260) * 2 * k;
  const yy = y - 9 * k + bob;
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(x, yy, 7 * k, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 1 * k;
  ctx.stroke();
  ctx.fillStyle = "#451a03";
  ctx.font = `800 ${10 * k}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("!", x, yy + 0.5 * k);
}

/** How long the trip still takes, on a small glass pill with a thin line of the way done. */
export function drawTripLabel(ctx: C, x: number, y: number, scale: number, text: string, done: number) {
  const k = 1 / scale;
  ctx.save();
  ctx.font = `600 ${10.5 * k}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 16 * k;
  const h = 18 * k;
  const top = y - 8 * k - h;
  ctx.fillStyle = "rgba(8,16,36,0.78)";
  ctx.beginPath();
  ctx.roundRect(x - w / 2, top, w, h, 9 * k);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 0.8 * k;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(text, x, top + 8 * k);
  const bar = w - 18 * k;
  ctx.lineCap = "round";
  ctx.lineWidth = 1.6 * k;
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.moveTo(x - bar / 2, top + 14.6 * k);
  ctx.lineTo(x + bar / 2, top + 14.6 * k);
  ctx.stroke();
  ctx.strokeStyle = "#fbbf24";
  ctx.beginPath();
  ctx.moveTo(x - bar / 2, top + 14.6 * k);
  ctx.lineTo(x - bar / 2 + bar * Math.max(0, Math.min(1, done)), top + 14.6 * k);
  ctx.stroke();
  ctx.restore();
}

const ROAD = new Set<string>(["scooter", "car", "truck"]);

const SPRITES: Record<string, (ctx: C, time: number, look: ThingLook) => number> = {
  goldlight: drawGoldLight,
  goldlantern: drawGoldLantern,
  dawnstar: drawDawnStar,
  ...FINE,
  // rewards of New Year Land (server/landdrive)
  sleigh(ctx, _t, { hue }) {
    shadow(ctx, 18);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, -1);
    ctx.lineTo(13, -1);
    ctx.quadraticCurveTo(20, -1, 19, -7);
    ctx.stroke();
    for (const x of [-9, 6]) {
      ctx.beginPath();
      ctx.moveTo(x, -1);
      ctx.lineTo(x, -5);
      ctx.stroke();
    }
    // presents behind the seat
    for (const [x, y, w, c] of [[-13, -17, 7, "#22c55e"], [-7, -16, 6, "#38bdf8"], [-11, -21, 5, "#facc15"]] as const) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, 6);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x + w / 2 - 0.5, y, 1, 6);
    }
    ctx.fillStyle = body(ctx, hue, -15, -4);
    ctx.beginPath();
    ctx.moveTo(-17, -16);
    ctx.quadraticCurveTo(-17, -4, -9, -4);
    ctx.lineTo(9, -4);
    ctx.quadraticCurveTo(16, -5, 15, -14);
    ctx.quadraticCurveTo(10, -9, 3, -10);
    ctx.lineTo(-8, -10);
    ctx.quadraticCurveTo(-13, -11, -14, -16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    return -22;
  },
  snowman(ctx) {
    shadow(ctx, 7, 2);
    for (const [y, r] of [[-5, 5.2], [-12, 3.9], [-17.6, 2.9]] as const) {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(0, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(100,130,170,0.55)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-3.6, -13);
    ctx.lineTo(-9, -16.5);
    ctx.moveTo(3.6, -13);
    ctx.lineTo(9, -16.5);
    ctx.stroke();
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-3.2, -15.6, 6.4, 1.5);
    ctx.fillRect(1.2, -15, 1.6, 4);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-3.8, -20.6, 7.6, 1.1);
    ctx.fillRect(-2.4, -24.4, 4.8, 4);
    for (const [x, y] of [[-1.1, -18.4], [1.1, -18.4], [0, -12.8], [0, -10.8]]) ctx.fillRect(x - 0.4, y - 0.4, 0.8, 0.8);
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(3.8, -17.2);
    ctx.lineTo(0, -16.8);
    ctx.fill();
    return -25;
  },
  icerink(ctx, time) {
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.ellipse(0, -1.5, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#cfeffd";
    ctx.beginPath();
    ctx.ellipse(0, -2.2, 15.4, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(-3, -2.4, 7, 2.1, 0.1, 0.4, 5);
    ctx.stroke();
    // two skaters
    for (const [k, c] of [[0, "#ef4444"], [Math.PI, "#7c3aed"]] as const) {
      const a = time / 1100 + k;
      const x = Math.cos(a) * 10;
      const y = -2.2 + Math.sin(a) * 2.8;
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(x - 0.9, y - 3, 0.8, 3);
      ctx.fillRect(x + 0.3, y - 3, 0.8, 3);
      ctx.fillStyle = c;
      ctx.fillRect(x - 1.5, y - 7, 3, 4.2);
      ctx.fillStyle = "#f5d0b0";
      ctx.beginPath();
      ctx.arc(x, y - 8.4, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineWidth = 0.5;
    for (let k = 0; k < 7; k++) {
      ctx.fillStyle = BULBS[(k + Math.floor(time / 600)) % BULBS.length];
      ctx.beginPath();
      ctx.arc(-15 + k * 5, 0.6 + (1 - ((k - 3) / 3.4) ** 2) * 3.4, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    return -13;
  },
  newyeartree(ctx, time) {
    shadow(ctx, 13, 3);
    drawFir(ctx, 0, 0, 38, { lit: true, snow: true, seed: Math.floor(time / 500) });
    for (const [x, c] of [[-9, "#ef4444"], [6, "#38bdf8"], [10, "#22c55e"]] as const) {
      ctx.fillStyle = c;
      ctx.fillRect(x - 2.2, -4, 4.4, 4);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x - 0.4, -4, 0.8, 4);
    }
    return -43;
  },
  // the Winter Pack (server/packs/packs.sql)
  frostfir(ctx, time) {
    shadow(ctx, 9, 2.4);
    drawFir(ctx, 0, 0, 26, { lit: true, snow: true, green: "#4f8f8a", seed: Math.floor(time / 700) });
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.ellipse(0, -0.6, 8, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    return -30;
  },
  // the gift of the second daily chest (server/firstday/firstday.sql)
  fireflytree(ctx, time) {
    shadow(ctx, 9, 2.4);
    ctx.strokeStyle = "#6b4226";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-1.5, -7, 0, -14);
    ctx.moveTo(-0.6, -9);
    ctx.quadraticCurveTo(4, -12, 6, -16);
    ctx.stroke();
    for (const [x, y, r, c] of [[-5, -16, 6, "#14532d"], [6, -17, 5.5, "#166534"], [0, -21, 7, "#15803d"], [-1.5, -23.5, 4, "#22a052"]] as const) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowColor = "rgba(253,224,71,0.95)";
    for (let k = 0; k < 9; k++) {
      const a = time / 1600 + k * 2.4;
      const glow = 0.5 + Math.sin(time / 420 + k * 1.7) * 0.5;
      ctx.globalAlpha = 0.25 + glow * 0.75;
      ctx.shadowBlur = 3 + glow * 4;
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (4 + (k % 3) * 3.4), -17 + Math.sin(a * 1.3) * (3 + (k % 4) * 2), 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    return -30;
  },
  // the prize of a full cookbook (server/forage/forage.sql)
  kitchengarden(ctx) {
    shadow(ctx, 14, 4);
    // two raised beds of planks, the far one first
    for (const [bx, by] of [[3, -6], [-3, 0]] as const) {
      ctx.fillStyle = "#4a2f1d";
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - 3);
      ctx.lineTo(bx, by - 7);
      ctx.lineTo(bx + 11, by - 3);
      ctx.lineTo(bx, by + 1);
      ctx.fill();
      ctx.fillStyle = "#a9713f";
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - 3);
      ctx.lineTo(bx, by + 1);
      ctx.lineTo(bx, by + 4);
      ctx.lineTo(bx - 11, by);
      ctx.fill();
      ctx.fillStyle = "#7d4f2a";
      ctx.beginPath();
      ctx.moveTo(bx + 11, by - 3);
      ctx.lineTo(bx, by + 1);
      ctx.lineTo(bx, by + 4);
      ctx.lineTo(bx + 11, by);
      ctx.fill();
      for (const [dx, dy, kind] of [[0, -5.2, 0], [-4, -3.8, 1], [4, -3.8, 2], [-7, -2.8, 0], [7, -2.8, 1], [0, -2.4, 2], [-3.4, -1.6, 0], [3.4, -1.6, 1], [0, -0.4, 0]] as const) {
        const [x, y] = [bx + dx, by + dy];
        ctx.fillStyle = kind === 0 ? "#6fcf5c" : "#2f9e44";
        ctx.beginPath();
        ctx.arc(x - 1, y - 1.2, 1.5, 0, Math.PI * 2);
        ctx.arc(x + 1, y - 1.2, 1.5, 0, Math.PI * 2);
        ctx.arc(x, y - 2.3, 1.6, 0, Math.PI * 2);
        ctx.fill();
        if (kind === 0) continue;
        ctx.fillStyle = kind === 1 ? "#ef4444" : "#fb923c";
        ctx.beginPath();
        ctx.arc(x + 0.5, y - 1.3, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // a small scarecrow keeps watch
    ctx.strokeStyle = "#8a5a33";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(9, -15);
    ctx.moveTo(4.5, -11.5);
    ctx.lineTo(13.5, -11.5);
    ctx.stroke();
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(6.4, -12.2, 5.2, 5.6);
    ctx.fillStyle = "#f5d9a8";
    ctx.beginPath();
    ctx.arc(9, -14.8, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e0a93b";
    ctx.beginPath();
    ctx.ellipse(9, -16, 3.8, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6.9, -16);
    ctx.lineTo(9, -20);
    ctx.lineTo(11.1, -16);
    ctx.fill();
    return -21;
  },
  // the three Resident+ decorations (server/plus/plus.sql)
  icelantern(ctx, time) {
    shadow(ctx, 9, 2.6);
    const glow = 0.8 + Math.sin(time / 700) * 0.2;
    const halo = ctx.createRadialGradient(0, -11, 1, 0, -11, 19);
    halo.addColorStop(0, `rgba(255,214,120,${0.55 * glow})`);
    halo.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(-19, -30, 38, 38);
    const face = (fill: string | CanvasGradient, ...pts: [number, number][]) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    };
    // the foot, a block of ice
    face("#cfe9fa", [-8, -2.4], [0, 0.6], [8, -2.4], [0, -5.4]);
    face("#8fc3e6", [-8, -2.4], [0, 0.6], [0, 3], [-8, 0]);
    face("#6da6cf", [8, -2.4], [0, 0.6], [0, 3], [8, 0]);
    // two panes, lit from inside
    const pane = (top: string, bottom: string) => {
      const g = ctx.createLinearGradient(0, -19, 0, 0);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      return g;
    };
    face(pane("rgba(190,232,255,0.92)", "rgba(255,205,120,0.95)"), [-6.2, -18.6], [0, -16], [0, -0.8], [-6.2, -3.4]);
    face(pane("rgba(150,205,240,0.92)", "rgba(250,178,90,0.95)"), [6.2, -18.6], [0, -16], [0, -0.8], [6.2, -3.4]);
    const flame = ctx.createRadialGradient(-0.6, -9, 0.4, 0, -8.6, 3.6);
    flame.addColorStop(0, "#fffbe0");
    flame.addColorStop(1, "rgba(255,190,70,0)");
    ctx.globalAlpha = glow;
    ctx.fillStyle = flame;
    ctx.fillRect(-4, -13, 8, 9);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-6.2, -18.6);
    ctx.lineTo(-6.2, -3.4);
    ctx.lineTo(0, -0.8);
    ctx.lineTo(6.2, -3.4);
    ctx.lineTo(6.2, -18.6);
    ctx.moveTo(0, -16);
    ctx.lineTo(0, -0.8);
    ctx.moveTo(-6.2, -11);
    ctx.lineTo(0, -8.4);
    ctx.lineTo(6.2, -11);
    ctx.stroke();
    // icicles under the roof, then the roof of snow
    for (const [x, l] of [[-6.4, 2.6], [-4, 3.6], [-1.6, 2.4], [1.6, 3.2], [4, 2.4], [6.2, 2]] as const) {
      const y = -15.4 - Math.abs(x) * 0.42;
      face("#d9f1ff", [x - 0.6, y], [x + 0.6, y], [x, y + l]);
    }
    face("#f4fbff", [-8.2, -18.6], [0, -26], [0, -15]);
    face("#bfdff3", [8.2, -18.6], [0, -26], [0, -15]);
    ctx.fillStyle = "#e6f6ff";
    ctx.beginPath();
    ctx.arc(0, -26.4, 1.4, 0, Math.PI * 2);
    ctx.fill();
    return -29;
  },
  rosearch(ctx) {
    shadow(ctx, 12, 2.6);
    ctx.strokeStyle = "#efe3cc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-10, -15);
    ctx.arc(0, -15, 10, Math.PI, 0);
    ctx.lineTo(10, 0);
    ctx.stroke();
    // leaves and roses climb up one side, over and down the other
    for (let k = 0; k < 46; k++) {
      const t = k / 45;
      const a = Math.PI + ((t - 0.3) / 0.4) * Math.PI;
      const [x, y] = t < 0.3 ? [-10, -0.6 - (t / 0.3) * 14.4] : t > 0.7 ? [10, -15 + ((t - 0.7) / 0.3) * 14.4] : [Math.cos(a) * 10, -15 + Math.sin(a) * 10];
      const dx = (((k * 37) % 13) - 6) * 0.2;
      const dy = (((k * 23) % 11) - 5) * 0.2;
      ctx.fillStyle = k % 3 ? "#3f8f43" : "#2c6b31";
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 1.5, 0, Math.PI * 2);
      ctx.fill();
      if (k % 2) continue;
      ctx.fillStyle = k % 4 ? "#f0567c" : "#d8345f";
      ctx.beginPath();
      ctx.arc(x - dx * 0.7, y - dy * 0.7, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffc2d0";
      ctx.beginPath();
      ctx.arc(x - dx * 0.7 - 0.3, y - dy * 0.7 - 0.35, 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    return -28;
  },
  cherrytree(ctx, time) {
    shadow(ctx, 12, 3);
    ctx.strokeStyle = "#6d4630";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-1.5, -9, 0.4, -16);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-0.4, -9.6);
    ctx.lineTo(-7, -17);
    ctx.moveTo(-0.2, -11.6);
    ctx.lineTo(7.4, -18);
    ctx.stroke();
    for (const [x, y, r] of [[-8.4, -19.6, 5.6], [8.4, -20.4, 5.8], [0, -17.6, 5.6], [-4.4, -26, 6], [5, -27, 6], [0.4, -31, 4.8]] as const) {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "#ffe3ee");
      g.addColorStop(1, "#ee8fb4");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let k = 0; k < 24; k++) {
      ctx.fillStyle = k % 2 ? "#fff5f9" : "#ffd0e0";
      ctx.beginPath();
      ctx.arc(-11 + ((k * 41) % 23), -31 + ((k * 29) % 15), 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    // petals on the ground, and a few that fall
    ctx.fillStyle = "#ffc4d8";
    for (let k = 0; k < 13; k++) {
      const falling = k > 8;
      const p = ((time / 5200 + k * 0.23) % 1 + 1) % 1;
      const x = falling ? -9 + (k - 9) * 6 + Math.sin(p * 9 + k) * 1.6 : -11 + ((k * 47) % 23);
      const y = falling ? -16 + p * 16 : -2 + ((k * 19) % 5);
      ctx.beginPath();
      ctx.ellipse(x, y, 0.8, 0.45, k, 0, Math.PI * 2);
      ctx.fill();
    }
    return -37;
  },
  garlandarch(ctx, time) {
    shadow(ctx, 11, 2.4);
    const arch = (r: number) => {
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(-r, -14);
      ctx.arc(0, -14, r, Math.PI, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
    };
    ctx.strokeStyle = "#1f6b43";
    ctx.lineWidth = 3.4;
    arch(10);
    ctx.strokeStyle = "#2f8f5b";
    ctx.lineWidth = 1.5;
    arch(10.6);
    // snow on the top
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -14, 11.6, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
    // bulbs up one side, over and down the other
    const lit = Math.floor(time / 500);
    for (let k = 0; k < 15; k++) {
      const [x, y] = k < 3 ? [-10, -2 - k * 4.4] : k > 11 ? [10, -2 - (14 - k) * 4.4] : [-Math.cos(((k - 2.5) / 9) * Math.PI) * 10, -14 - Math.sin(((k - 2.5) / 9) * Math.PI) * 10];
      ctx.fillStyle = BULBS[(k + lit) % BULBS.length];
      ctx.beginPath();
      ctx.arc(x, y, 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
    // the bow
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-4.4, -26.6);
    ctx.lineTo(-4.4, -21.4);
    ctx.lineTo(4.4, -26.6);
    ctx.lineTo(4.4, -21.4);
    ctx.closePath();
    ctx.fill();
    return -28;
  },
};

function drawCrate(ctx: C): number {
  shadow(ctx, 6, 2);
  ctx.fillStyle = "#a16207";
  ctx.fillRect(-5, -9, 10, 9);
  return -10;
}
