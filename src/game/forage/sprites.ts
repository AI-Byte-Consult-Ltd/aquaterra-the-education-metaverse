import picture from "./mushroom.json";

export type Find = "mushroom" | "berries" | "nuts";

type C = CanvasRenderingContext2D;
const ball = (ctx: C, x: number, y: number, r: number, light: string, dark: string) => {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};
const leaf = (ctx: C, x: number, y: number, len: number, turn: number, color: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0);
  ctx.fill();
  ctx.restore();
};

/** An edible boletus with a small one beside it, in a 100 x 100 box; scripts/icon-font.py makes the emoji from the same picture. */
let layers: [string, Path2D][] | null = null;
function mushroom(ctx: C, x: number, y: number, s: number) {
  layers ??= (picture as [string, string][]).map(([color, path]) => [color, new Path2D(path)]);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.138 * s, 0.138 * s);
  ctx.translate(-50, -93);
  for (const [color, path] of layers) {
    ctx.fillStyle = color;
    ctx.fill(path);
  }
  ctx.restore();
}

/** Something to gather in the forest; x, y is the ground under it, about 14 units tall at s = 1. */
export function drawFind(ctx: C, kind: Find, x: number, y: number, s: number) {
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y + 0.3 * s, 6.5 * s, 2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  if (kind === "mushroom") {
    mushroom(ctx, x, y, s);
  } else if (kind === "berries") {
    for (const [a, l] of [[-2.7, 7], [-2.1, 8], [-1.5, 8], [-0.9, 8], [-0.4, 7]] as const) leaf(ctx, x, y - 0.5 * s, l * s, a, a < -1.6 ? "#4f9a4a" : "#3a7c3c");
    for (const [dx, dy] of [[-3.4, -3.6], [3.3, -3.4], [-1, -5.6], [1.7, -6], [0.1, -2.6]] as const) ball(ctx, x + dx * s, y + dy * s, 1.75 * s, "#a9c4ff", "#2c3f9e");
  } else {
    leaf(ctx, x - 1 * s, y - 2 * s, 7.5 * s, -2.5, "#4f9a4a");
    leaf(ctx, x + 1 * s, y - 2 * s, 7.5 * s, -0.65, "#3a7c3c");
    for (const [dx, dy, r] of [[-2.4, -2.4, 2.6], [2.5, -2.3, 2.5], [0, -5, 2.6]] as const) {
      ball(ctx, x + dx * s, y + dy * s, r * s, "#e2a868", "#8a4d20");
      ctx.fillStyle = "#6fae52";
      ctx.beginPath();
      ctx.arc(x + dx * s, y + (dy - r * 0.35) * s, r * 0.86 * s, Math.PI * 1.08, Math.PI * 1.92);
      ctx.fill();
    }
  }
}
