/** Stickers of the technology pages (keys of src/game/shop/pictures.ts):
 * era:<era>:<k> a home of an era, eratower:<era>:<k> its skyscraper, house:<design>:<plot>|<level>|<t for a tower> a building of mine,
 * tool:<step> the tools of a step, man:<trade place>:<look> a worker (look as in drawWorker). */
import type { Plot } from "@/game/world/generator";
import { cottageDesign, cottagePalette, drawCottage } from "@/game/world/cottages";
import { ERA_BASE, eraCottage, eraOf, eraTowerLook } from "@/game/world/eras";
import { shade, type RGB } from "@/game/world/palette";
import { drawSignature, signatureOf, type SignatureId } from "@/game/world/signature";
import { drawWorker, TOOL_COLORS } from "@/game/orders/outfits";
import { line, lit, oval, poly, type C } from "@/game/home/thingParts";
import type { Picture } from "@/game/shop/pictures";
import { brush } from "@/game/shop/art/brush";

const css = (c: RGB, k = 1) => `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(",")})`;
const [W, H, DEEP] = [23, 11.5, 4];

/** The piece of land a building stands on; homes of the Ocean Age stand over water. */
const ground = (ctx: C, era: number) => {
  const sea = era === 3;
  poly(ctx, -W, 0, 0, H, 0, H + DEEP, -W, DEEP);
  ctx.fillStyle = sea ? "#1f7fb4" : "#b98350";
  ctx.fill();
  poly(ctx, W, 0, 0, H, 0, H + DEEP, W, DEEP);
  ctx.fillStyle = sea ? "#186794" : "#935f35";
  ctx.fill();
  poly(ctx, 0, -H, W, 0, 0, H, -W, 0);
  lit(ctx, sea ? "#37b3dd" : era === 6 ? "#a9c065" : era === 4 ? "#a9b7c9" : era === 5 ? "#6f8fd0" : "#86c95c", -W, W, 0.12);
};

const cottage = (ctx: C, plotId: number, design: number, level: number) => {
  const plot = { id: plotId } as Plot;
  const era = eraOf(design);
  const base = cottageDesign(plot, "temperate", era ? design % ERA_BASE : design);
  const c = { ...(era ? eraCottage(plot, base, era, design % ERA_BASE) : base), level };
  ground(ctx, era);
  drawCottage(ctx, 0, 0, c, cottagePalette(c, 1), 38, 19, 0);
};

/** A skyscraper in the glass, frame and crown of its era. */
const tower = (ctx: C, era: number, k: number, plotId: number) => {
  const l = eraTowerLook({ id: plotId } as Plot, era, k);
  ground(ctx, era === 3 ? 3 : 0);
  const tiers = l.profile === "stepped" ? [[14, 30], [10, 24], [6.5, 14]] : l.profile === "taper" ? [[13, 26], [11, 24], [9, 18]] : l.profile === "podium" ? [[16, 12], [10.5, 52]] : [[12.5, 66]];
  let y = 5;
  for (const [r, h] of tiers) {
    const q = r / 2;
    poly(ctx, -r, y - q, 0, y, 0, y - h, -r, y - h - q);
    ctx.fillStyle = css(l.glass, 1.12);
    ctx.fill();
    poly(ctx, r, y - q, 0, y, 0, y - h, r, y - h - q);
    ctx.fillStyle = css(l.glass, 0.74);
    ctx.fill();
    for (let v = 4; v < h - 1.5; v += 4.4) {
      line(ctx, "rgba(255,238,170,0.92)", 1.5, -r + 1.6, y - q - v + 0.8, -1.6, y - v - 0.8);
      line(ctx, "rgba(255,238,170,0.62)", 1.5, r - 1.6, y - q - v + 0.8, 1.6, y - v - 0.8);
    }
    for (const x of [-r, 0, r]) line(ctx, css(l.frame), 1.1, x, y - Math.abs(x) / 2, x, y - Math.abs(x) / 2 - h);
    poly(ctx, -r, y - h - q, 0, y - h - r, r, y - h - q, 0, y - h);
    ctx.fillStyle = css(l.frame);
    ctx.fill();
    y -= h + 1;
    if (tiers.length > 1) y -= q * 0.3;
  }
  const f = css(l.frame);
  if (l.top === "clock") {
    poly(ctx, -6, y - 2, 6, y - 2, 6, y - 13, 0, y - 21, -6, y - 13);
    lit(ctx, f, -6, 6);
    oval(ctx, 0, y - 9, 3.6);
    ctx.fillStyle = "#fffdf5";
    ctx.fill();
    line(ctx, "#17203a", 0.9, 0, y - 11.4, 0, y - 9, 1.8, y - 8);
  } else if (l.top === "wave") {
    ctx.beginPath();
    ctx.moveTo(-7, y - 1);
    ctx.quadraticCurveTo(-5, y - 17, 8, y - 16);
    ctx.quadraticCurveTo(2, y - 11, 6, y - 1);
    ctx.closePath();
    lit(ctx, css(l.glass, 1.3), -7, 8);
  } else if (l.top === "halo") {
    line(ctx, f, 1.6, 0, y, 0, y - 14);
    ctx.strokeStyle = f;
    ctx.lineWidth = 2;
    oval(ctx, 0, y - 13, 10, 4);
    ctx.stroke();
  } else {
    poly(ctx, -4, y - 2, 4, y - 2, 0, y - 22);
    lit(ctx, f, -4, 4);
    line(ctx, f, 1.2, 0, y - 20, 0, y - 28);
  }
};

/** A signature skyscraper, the same drawing as on the map. */
const signature = (ctx: C, id: SignatureId, grade: number) => {
  ground(ctx, 0);
  ctx.save();
  ctx.scale(0.5, 0.5);
  drawSignature(ctx, id, { x: 0, y: 0, a: 1.1, b: 1.1, height: 156, night: false, grade, tone: (c, k = 1) => shade(c, 1, k) });
  ctx.restore();
};

/** An axe and a pick crossed, later with a gear: in the metal of their era. */
const tools = (ctx: C, step: number) => {
  const steel = TOOL_COLORS[Math.min(step, 7)];
  const wood = step >= 6 ? "#dbe4f5" : "#a8703d";
  ctx.save();
  ctx.scale(1.05, 1.05);
  ctx.translate(-24, -44);
  const b = brush(ctx);
  b.s("M35 41 L14 11", wood, 4);
  b.s("M13 41 L33 11", wood, 4);
  b.s("M36 41 L15 11 M14 41 L34 11", "rgba(12,20,52,0.2)", 1.2);
  b.f("M2 20 Q8 4 27 5 Q15 11 9 22Z", steel, 2, 27, 0.4);
  b.f("M27 9 L37 17 Q45 9 39 2 Q32 0 27 9Z", steel, 26, 43, 0.4);
  if (step >= 3) {
    for (let i = 0; i < 8; i++) b.turn(24, 33, i * 45, () => b.p("M21.8 21.6 h4.4 v5 h-4.4Z", steel));
    b.b(24, 33, 8.4, steel);
    b.o(24, 33, 3.4, "#17203a");
    if (step >= 5) b.o(24, 33, 2.4, step >= 7 ? "#7df3ff" : "#eaffff");
  }
  ctx.restore();
};

export const TECH_KINDS = ["era", "eratower", "house", "tool", "man"];
export function techPicture(kind: string, id: string, rest = ""): Picture {
  if (kind === "tool") return { draw: (c) => tools(c, Number(id)), reach: 60 };
  if (kind === "man") return { draw: (c) => drawWorker(c, 0, 0, 1.5, id, 0.4, Number(rest), Number(rest)), reach: 40 };
  if (kind === "eratower") return { draw: (c) => tower(c, Number(id), Number(rest), Number(id) * 65 + Number(rest)), reach: 130 };
  if (kind === "house") {
    const [plot, level, high] = rest.split("|");
    const design = Number(id);
    const own = high ? signatureOf(design) : undefined;
    if (own) return { draw: (c) => signature(c, own.id, Number(level)), reach: 130 };
    return high ? { draw: (c) => tower(c, eraOf(design) || 2, design % ERA_BASE, Number(plot)), reach: 130 } : { draw: (c) => cottage(c, Number(plot), design, Number(level)), reach: 80 };
  }
  return { draw: (c) => cottage(c, Number(id) * 65 + Number(rest), Number(id) * ERA_BASE + Number(rest), 0), reach: 80 };
}
/** The building of a resident on its card. */
export const housePicture = (plotId: number, design: number, level: number, high: boolean) => `house:${design}:${plotId}|${level}${high ? "|t" : ""}`;
