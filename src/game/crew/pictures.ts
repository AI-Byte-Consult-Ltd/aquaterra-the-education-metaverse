/** Stickers of work (keys of src/game/shop/pictures.ts): work:<kind>:<good>:<stage>, crew:<kind>:<how many>, goal:<goal>. */
import { drawFieldTile, type FieldStage } from "@/game/farm/map";
import { drawWorker } from "@/game/orders/outfits";
import { line, lit, oval, pillar, poly, type C } from "@/game/home/thingParts";
import { drawFir } from "@/game/winter/draw";
import type { Picture } from "@/game/shop/pictures";

const W = 40;
const H = 20;
/** A piece of land cut out of the map: its middle at 0,0. */
const ground = (ctx: C, top: string, left: string, right: string, deep = 9) => {
  poly(ctx, -W, 0, 0, H, 0, H + deep, -W, deep);
  ctx.fillStyle = left;
  ctx.fill();
  poly(ctx, W, 0, 0, H, 0, H + deep, W, deep);
  ctx.fillStyle = right;
  ctx.fill();
  poly(ctx, 0, -H, W, 0, 0, H, -W, 0);
  lit(ctx, top, -W, W, 0.12);
};
const land = (ctx: C, top = "#86c95c") => ground(ctx, top, "#a8713f", "#855530");
const sea = (ctx: C) => ground(ctx, "#2f9fd0", "#1f7fb4", "#186794", 7);

const field = (ctx: C, water: boolean, crop: string, stage: FieldStage) => {
  if (water) sea(ctx);
  else land(ctx, "#9ccf62");
  const now = 1000;
  const f = { crop, planted: 0, ready: stage === "ripe" ? 900 : 1600 };
  for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) drawFieldTile(ctx, (u - v) * (W / 2), -H + (u + v) * (H / 2), W, H, u * 7 + v * 3 + 1, f, { grow: stage === "ripe" ? 1 : now / f.ready, stage }, water, false, 1200);
  drawWorker(ctx, 17, 13, 1.35, water ? "seafarm" : "farm", 0.5, 1);
};

/** A box seen from the corner of the map: foot of its front corner at x, y. */
const block = (ctx: C, x: number, y: number, a: number, b: number, h: number, color: string, roof: string) => {
  poly(ctx, x - a, y - a / 2, x, y, x, y - h, x - a, y - a / 2 - h);
  ctx.fillStyle = color;
  ctx.fill();
  poly(ctx, x + b, y - b / 2, x, y, x, y - h, x + b, y - b / 2 - h);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = "rgba(12,20,52,0.26)";
  ctx.fill();
  poly(ctx, x, y - h, x + b, y - h - b / 2, x + b - a, y - h - (a + b) / 2, x - a, y - h - a / 2);
  ctx.fillStyle = roof;
  ctx.fill();
};

const ORE: Record<string, string> = { stone: "#dfe5ea", iron: "#c0432d", copper: "#f08a3c", gold: "#ffd83a" };
const mine = (ctx: C, ore: string) => {
  land(ctx, "#a7b07a");
  poly(ctx, -31, 0, -21, -25, -11, -22, -2, -42, 9, -33, 16, -37, 27, -8, 22, 5, 0, 11);
  lit(ctx, "#8b8792", -31, 27);
  poly(ctx, -2, -42, 9, -33, 5, -14, 12, 8, 22, 5, 27, -8, 16, -37, 9, -33);
  ctx.fillStyle = "rgba(20,24,50,0.22)";
  ctx.fill();
  for (const [x, y] of [[-20, -14], [-6, -28], [11, -24], [18, -10], [-13, -4], [4, -36]]) {
    poly(ctx, x - 3, y, x - 1, y - 3.4, x + 3, y - 2, x + 2, y + 2);
    lit(ctx, ORE[ore] ?? ORE.stone, x - 3, x + 3);
  }
  ctx.beginPath();
  ctx.moveTo(-8, 9);
  ctx.lineTo(-8, -4);
  ctx.quadraticCurveTo(-1, -13, 6, -4);
  ctx.lineTo(6, 9.6);
  ctx.closePath();
  ctx.fillStyle = "#231a1e";
  ctx.fill();
  line(ctx, "#9a6b3f", 2.4, -8, 9, -8, -5, 6, -5, 6, 9.6);
  // a cart of ore
  for (const x of [-22, -18, -14]) {
    oval(ctx, x, 1.6 - Math.abs(x + 18) * 0.2, 2.8);
    lit(ctx, ORE[ore] ?? ORE.stone, x - 3, x + 3);
  }
  poly(ctx, -26, 2, -10, 2, -12, 9, -24, 9);
  lit(ctx, "#4c5c78", -26, -10);
  for (const x of [-22, -14]) {
    oval(ctx, x, 9.6, 1.8);
    ctx.fillStyle = "#17203a";
    ctx.fill();
  }
};
const pit = (ctx: C, dark: string, light: string) => {
  land(ctx, light);
  for (const [k, c] of [[1, dark], [0.72, light], [0.44, dark]] as const) {
    oval(ctx, -8, 1 + (1 - k) * 4, 23 * k, 11 * k);
    lit(ctx, c, -30, 16, 0.3);
  }
  for (const [x, y, r] of [[14, -6, 11], [23, -1, 7]]) {
    poly(ctx, x - r, y + 3, x, y - r * 1.25, x + r, y + 3, x, y + r * 0.5);
    lit(ctx, light, x - r, x + r, 0.45);
  }
};
const timber = (ctx: C) => {
  land(ctx);
  for (const [x, y, h] of [[-26, -3, 38], [-13, -9, 46], [2, -13, 42], [17, -8, 34]]) drawFir(ctx, x, y, h);
  for (const [x, y] of [[-15, 10], [-6, 10], [-10.5, 3]]) {
    poly(ctx, x, y - 4.4, x + 13, y - 10.8, x + 13, y - 2.2, x, y + 4.4);
    lit(ctx, "#a4632f", x, x + 13, 0.2);
    oval(ctx, x, y, 3.6, 4.4);
    lit(ctx, "#f1c98b", x - 4, x + 4);
    oval(ctx, x, y, 1.6, 2);
    ctx.strokeStyle = "#a4632f";
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
};
const derrick = (ctx: C, water: boolean) => {
  if (water) sea(ctx);
  else land(ctx, "#d6b06a");
  const y = water ? -4 : 4;
  if (water) {
    for (const x of [-20, -4, 14]) pillar(ctx, x, 7 - Math.abs(x) * 0.1, 3, 14, "#e27a2b");
    block(ctx, -2, 4, 24, 22, 4, "#ffce3a", "#ffe07a");
    block(ctx, 13, -3, 9, 7, 9, "#f4f7fb", "#ffffff");
  } else {
    block(ctx, 22, 3, 10, 8, 9, "#d8402f", "#f0705c");
  }
  const col = "#e8452f";
  line(ctx, col, 2.2, -18, y - 2, -7, y - 52, 4, y);
  line(ctx, col, 1.4, -15.6, y - 12, 1.8, y - 11, -13, y - 25, -1, y - 25, -10, y - 38, -4, y - 38);
  line(ctx, col, 1.2, -15.6, y - 12, -1, y - 25, -10, y - 38);
  line(ctx, col, 1.2, 1.8, y - 11, -13, y - 25, -4, y - 38);
  oval(ctx, -7, y - 53, 3);
  lit(ctx, "#ffce3a", -10, -4);
};
const GOODS: Record<string, [string, string, string]> = {
  bricks: ["#c9593a", "#e27a55", "#c4492d"], steel: ["#7288a8", "#93a9c8", "#c6d4e6"], glass: ["#5fb6c9", "#8bd6e4", "#bff1f7"], concrete: ["#a9b0ba", "#c9d0d9", "#e3e8ee"], materials: ["#eba23a", "#ffc562", "#c98a4c"],
};
const factory = (ctx: C, good: string) => {
  land(ctx, "#b9c48a");
  const [wall, roof, pile] = GOODS[good] ?? GOODS.materials;
  for (const [x, h] of [[-16, 44], [-7, 36]]) {
    pillar(ctx, x, -8, 5.4, h, "#c86a48");
    pillar(ctx, x, -8 - h * 0.78, 5.4, 4, "#ffffff");
    for (const [dx, dy, r] of [[1, -4, 3], [5, -8, 4], [10, -11, 4.6]]) {
      oval(ctx, x + dx, -8 - h + dy, r);
      ctx.fillStyle = "#f3f6fb";
      ctx.fill();
    }
  }
  block(ctx, -2, 9, 26, 24, 17, wall, roof);
  // the saw of the roof
  for (const k of [0, 1, 2]) {
    const x = -2 + k * 8;
    const y = -8 - k * 4;
    poly(ctx, x, y, x + 8, y - 4, x + 8, y - 12);
    ctx.fillStyle = roof;
    ctx.fill();
    ctx.fillStyle = "rgba(12,20,52,0.18)";
    ctx.fill();
    poly(ctx, x + 8, y - 12, x + 8, y - 4, x - 18, y - 17, x - 18, y - 25);
    lit(ctx, "#ffe89a", x - 18, x + 8, 0.12);
  }
  for (const x of [-24, -15]) {
    poly(ctx, x, -7 + (x + 24) / 2, x + 6, -4 + (x + 24) / 2, x + 6, 2 + (x + 24) / 2, x, -1 + (x + 24) / 2);
    ctx.fillStyle = "#ffe07a";
    ctx.fill();
  }
  for (const [x, y] of [[8, 12], [14, 9], [11, 6]]) block(ctx, x, y, 5, 5, 4.5, pile, "#ffffff88");
};

const works = (ctx: C, kind: string, good: string) => {
  if (kind === "timber") timber(ctx);
  else if (kind === "claypit") pit(ctx, "#a4502c", "#d8834f");
  else if (kind === "sandpit") pit(ctx, "#d9a84a", "#f6d98e");
  else if (kind === "oilwell" || kind === "oilrig") derrick(ctx, kind === "oilrig");
  else if (good in GOODS) factory(ctx, good);
  else mine(ctx, good);
  drawWorker(ctx, 22, 11, 1.35, kind, -0.4, 2);
};

/** Workers side by side, the one in the middle in front. */
const crew = (ctx: C, kinds: string[]) => {
  const n = kinds.length;
  const order = kinds.map((_, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
  for (const i of order) {
    const d = i - (n - 1) / 2;
    drawWorker(ctx, d * 11, 3 - Math.abs(d) * 2.2, 1.5, kinds[i], (i % 2 ? 1 : -1) * 0.5, i + 1);
  }
};

const LINE = ["timber", "farm", "seafarm", "steelmill"];

export function workPicture(kind: string, a = "", b = ""): Picture {
  if (kind === "crew") return { draw: (c) => crew(c, a === "all" ? LINE : Array.from({ length: Number(b) || 1 }, () => a)), reach: 60 };
  if (a === "farm" || a === "seafarm") {
    const [crop, stage] = b.split("|");
    return { draw: (c) => field(c, a === "seafarm", crop, stage === "ripe" ? "ripe" : "growing"), reach: 84 };
  }
  return { draw: (c) => works(c, a, b), reach: 84 };
}

/** The place on its card, as it stands on the map now. */
export const placePicture = (p: { kind: string; good: string; ripe: boolean | null }) =>
  p.kind === "farm" || p.kind === "seafarm" ? `work:${p.kind}:${p.good}|${p.ripe ? "ripe" : "growing"}` : `work:${p.kind}:${p.good}`;
