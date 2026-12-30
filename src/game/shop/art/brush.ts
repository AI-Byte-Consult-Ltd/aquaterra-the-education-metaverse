/** Brushes for the small pictures of goods and places: SVG paths in a 100 × 100 box, lit from the upper left like the things of the plots. */
import type { C } from "@/game/home/thingParts";
import type { Draw } from "../sticker";

export interface Brush {
  ctx: C;
  /** A shape in a colour with light and shade between x0 and x1. */
  f: (d: string, color: string, x0?: number, x1?: number, deep?: number) => void;
  /** A shape in one flat colour. */
  p: (d: string, color: string) => void;
  /** A line. */
  s: (d: string, color: string, w: number) => void;
  /** A ball, or an egg when ry is given. */
  b: (x: number, y: number, r: number, color: string, ry?: number) => void;
  /** A flat dot. */
  o: (x: number, y: number, r: number, color: string, ry?: number) => void;
  /** Anything turned around a point. */
  turn: (x: number, y: number, deg: number, draw: () => void) => void;
}
export type Art = (b: Brush) => void;

const TAU = Math.PI * 2;

export const brush = (ctx: C): Brush => {
  const p: Brush["p"] = (d, color) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  };
  const o: Brush["o"] = (x, y, r, color, ry = r) => {
    ctx.beginPath();
    ctx.ellipse(x, y, r, ry, 0, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  };
  return {
    ctx, p, o,
    f(d, color, x0 = 10, x1 = 90, deep = 0.34) {
      const path = new Path2D(d);
      ctx.fillStyle = color;
      ctx.fill(path);
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, "rgba(255,255,255,0.36)");
      g.addColorStop(0.42, "rgba(255,255,255,0)");
      g.addColorStop(1, `rgba(12,20,52,${deep})`);
      ctx.fillStyle = g;
      ctx.fill(path);
    },
    s(d, color, w) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke(new Path2D(d));
    },
    b(x, y, r, color, ry = r) {
      o(x, y, r, color, ry);
      const m = Math.max(r, ry);
      const g = ctx.createRadialGradient(x - r * 0.35, y - ry * 0.4, m * 0.08, x, y, m * 1.05);
      g.addColorStop(0, "rgba(255,255,255,0.62)");
      g.addColorStop(0.35, "rgba(255,255,255,0.08)");
      g.addColorStop(0.6, "rgba(12,20,52,0)");
      g.addColorStop(1, "rgba(12,20,52,0.36)");
      ctx.fillStyle = g;
      ctx.fill();
    },
    turn(x, y, deg, draw) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.translate(-x, -y);
      draw();
      ctx.restore();
    },
  };
};

/** A picture from the 100 × 100 box as a drawing with its foot at 0,0 (about 50 units tall). */
export const inBox = (art: Art): Draw => (ctx) => {
  ctx.save();
  ctx.scale(0.5, 0.5);
  ctx.translate(-50, -95);
  art(brush(ctx));
  ctx.restore();
};
