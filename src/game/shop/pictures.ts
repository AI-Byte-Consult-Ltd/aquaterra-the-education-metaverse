/** What stands on a shop card, by key: thing:car, thing:bench:#fb7185 (in that colour), mon:pagoda, set:2, coins:1..3 (pouch, chest, vault), coin:, home:,
 * good:rose (goods of the market), place:farm (the menu), land:desert (a district), civic:bank,
 * work: and crew: (src/game/crew/pictures.ts), era:, eratower:, house:, tool: and man: (src/game/tech/pictures.ts). */
import { drawThing } from "@/game/home/sprites";
import { line, lit, oval, poly, type C } from "@/game/home/thingParts";
import { isHill } from "@/game/founders/hills";
import { drawHill } from "@/game/founders/hillsArt";
import { drawMonument, type MonumentId } from "@/game/founders/monuments";
import { drawStele, type SteleId } from "@/game/founders/steles";
import { cottagePalette, drawCottage, type Cottage } from "@/game/world/cottages";
import { drawCivic, type CivicId } from "@/game/world/civic";
import { inBox } from "./art/brush";
import { GOODS } from "./art/goods";
import { land } from "./art/land";
import { PLACES } from "./art/places";
import { workPicture } from "@/game/crew/pictures";
import { TECH_KINDS, techPicture } from "@/game/tech/pictures";
import type { Draw } from "./sticker";

const STELE: Record<string, SteleId> = { 1: "rome", 2: "egypt", 3: "washington", 4: "arch" };

/** A Tide coin seen from the side and a little from above: gold rim, sea inside, the wave on it. */
const coin = (ctx: C, x: number, y: number, r: number, flat = 0.42, thick = r * 0.34) => {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * flat, 0, 0, Math.PI);
  ctx.lineTo(x - r, y - thick);
  ctx.ellipse(x, y - thick, r, r * flat, 0, Math.PI, 0, true);
  ctx.closePath();
  lit(ctx, "#e8960c", x - r, x + r, 0.3);
  oval(ctx, x, y - thick, r, r * flat);
  lit(ctx, "#ffd54a", x - r, x + r, 0.16);
  oval(ctx, x, y - thick, r * 0.74, r * flat * 0.74);
  ctx.fillStyle = "#19b5d8";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = r * 0.13;
  ctx.beginPath();
  for (let i = -20; i <= 20; i++) ctx.lineTo(x + i * r * 0.026, y - thick + Math.sin(i * 0.31) * r * flat * 0.2);
  ctx.stroke();
};
const pile = (ctx: C, x: number, y: number, n: number, r = 5) => {
  for (let i = 0; i < n; i++) coin(ctx, x + Math.sin(i * 2.4 + x) * r * 0.1, y - i * r * 0.36, r);
};

const pouch = (ctx: C) => {
  pile(ctx, 14, 1, 3);
  ctx.beginPath();
  ctx.moveTo(-4, -22);
  ctx.bezierCurveTo(-20, -16, -19, 1, -8, 1);
  ctx.lineTo(6, 1);
  ctx.bezierCurveTo(16, 1, 17, -16, 3, -22);
  ctx.closePath();
  lit(ctx, "#2d8fd6", -18, 15);
  ctx.beginPath();
  ctx.moveTo(-3, -22);
  ctx.quadraticCurveTo(-9, -27, -10, -30);
  ctx.quadraticCurveTo(-5, -29, -3, -31);
  ctx.quadraticCurveTo(-0.5, -29, 2, -31);
  ctx.quadraticCurveTo(4, -29, 9, -30);
  ctx.quadraticCurveTo(7, -26, 2, -22);
  ctx.closePath();
  lit(ctx, "#4bb0ef", -10, 9);
  line(ctx, "#ffd54a", 2.2, -5.4, -22, 4.4, -22);
  line(ctx, "#ffd54a", 1.2, 3, -21.6, 7.4, -17.4);
  oval(ctx, 7.6, -16.8, 1.3);
  lit(ctx, "#ffd54a", 6, 9);
  coin(ctx, -1.4, -6.4, 6.6, 0.94, 0.9);
  pile(ctx, 8, 5.4, 1);
  pile(ctx, -13, 4.6, 2);
};

const chest = (ctx: C) => {
  // lid thrown back
  ctx.beginPath();
  ctx.moveTo(-20, -17);
  ctx.quadraticCurveTo(-20, -35, 0, -35);
  ctx.quadraticCurveTo(20, -35, 20, -17);
  ctx.closePath();
  lit(ctx, "#7a3f18", -20, 20);
  ctx.beginPath();
  ctx.moveTo(-16.4, -17);
  ctx.quadraticCurveTo(-16.4, -31, 0, -31);
  ctx.quadraticCurveTo(16.4, -31, 16.4, -17);
  ctx.closePath();
  ctx.fillStyle = "#3d1d0b";
  ctx.fill();
  ctx.strokeStyle = "#ffc83a";
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-19.4, -17);
  ctx.quadraticCurveTo(-19.4, -34.4, 0, -34.4);
  ctx.quadraticCurveTo(19.4, -34.4, 19.4, -17);
  ctx.stroke();
  // Tide up to the brim
  for (const [x, y] of [[-11, -16], [11, -16], [0, -17], [-6, -19.6], [6, -19.6], [0, -22.6], [-13, -14], [13, -14], [-5, -14], [5, -14]]) coin(ctx, x, y, 5.4);
  poly(ctx, -20, -15, 20, -15, 18.4, 2, -18.4, 2);
  lit(ctx, "#a9602a", -20, 20);
  for (const y of [-9.4, -3.8]) line(ctx, "rgba(60,25,5,0.45)", 0.6, -19.4, y, 19.4, y);
  for (const x of [-13.5, 13.5]) {
    poly(ctx, x - 2, -15, x + 2, -15, x + 1.8, 2, x - 1.8, 2);
    lit(ctx, "#ffc83a", x - 2, x + 2);
  }
  ctx.beginPath();
  ctx.roundRect(-20.6, -16.6, 41.2, 3.2, 1);
  lit(ctx, "#ffc83a", -20, 20);
  ctx.beginPath();
  ctx.roundRect(-4.2, -16, 8.4, 9.6, 1.6);
  lit(ctx, "#ffdf7a", -4, 4);
  oval(ctx, 0, -12, 1.5);
  ctx.fillStyle = "#4a2208";
  ctx.fill();
  poly(ctx, -0.8, -12, 0.8, -12, 1.2, -8.4, -1.2, -8.4);
  ctx.fill();
  pile(ctx, -22, 4.6, 2);
  pile(ctx, 21, 5, 3);
  pile(ctx, 12, 7, 1);
};

const vault = (ctx: C) => {
  // hills of coins on both sides, the vault with its round door open
  for (const [x, y, n] of [[-29, -1, 6], [29, -1, 7], [-23, 2, 4], [24, 2, 4]]) pile(ctx, x, y, n, 5.6);
  ctx.beginPath();
  ctx.roundRect(-22, -42, 44, 44, 5);
  lit(ctx, "#4b6fa8", -22, 22);
  ctx.beginPath();
  ctx.roundRect(-18.6, -38.6, 37.2, 37.2, 3.4);
  lit(ctx, "#6f95cf", -19, 19);
  for (const [x, y] of [[-15.6, -35.6], [15.6, -35.6], [-15.6, -4.4], [15.6, -4.4]]) {
    oval(ctx, x, y, 1.4);
    lit(ctx, "#ffd54a", x - 1.4, x + 1.4);
  }
  oval(ctx, 0, -20, 15.6);
  lit(ctx, "#ffc83a", -16, 16);
  oval(ctx, 0, -20, 13);
  ctx.fillStyle = "#12203f";
  ctx.fill();
  ctx.save();
  oval(ctx, 0, -20, 13);
  ctx.clip();
  for (const [x, y] of [[-8, -20], [8, -20], [0, -22], [-11, -16], [-4, -17], [4, -17], [11, -16], [-7, -12], [0, -13], [7, -12], [-3, -8], [4, -8]]) coin(ctx, x, y, 5.6);
  ctx.restore();
  // door on its hinge
  ctx.save();
  ctx.translate(20, -20);
  ctx.scale(0.5, 1);
  oval(ctx, 5, 0, 16);
  lit(ctx, "#35538a", -11, 21);
  oval(ctx, 2, 0, 14.6);
  lit(ctx, "#a9c4ec", -13, 17);
  ctx.strokeStyle = "#ffc83a";
  ctx.lineWidth = 2;
  oval(ctx, 2, 0, 6);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    line(ctx, "#ffc83a", 1.8, 2 - Math.cos(a) * 9, -Math.sin(a) * 9, 2 + Math.cos(a) * 9, Math.sin(a) * 9);
  }
  ctx.restore();
  for (const [x, y, n] of [[-17, 6, 3], [-6, 8, 2], [5, 8, 3], [16, 6.6, 2]]) pile(ctx, x, y, n, 5.6);
};

const HOME: Cottage = {
  form: "ell", roof: "gable", floors: 2, material: "cream", glazing: "panes", flip: false, pool: true, deck: true, solar: false, chimney: true, shrubs: true,
  wall: [250, 238, 212], wall2: [214, 134, 88], roofColor: [206, 84, 58],
};
const home = (ctx: C) => {
  poly(ctx, 0, -31, 62, 0, 0, 31, -62, 0);
  ctx.fillStyle = "#7cc864";
  ctx.fill();
  poly(ctx, -62, 0, 0, 31, 0, 38, -62, 7);
  ctx.fillStyle = "#b98350";
  ctx.fill();
  poly(ctx, 62, 0, 0, 31, 0, 38, 62, 7);
  ctx.fillStyle = "#935f35";
  ctx.fill();
  drawCottage(ctx, 0, -21, HOME, cottagePalette(HOME, 1), 124, 62);
};

export interface Picture { draw: Draw; reach: number }

export function picture(key: string): Picture {
  const [kind, id, color] = key.split(":");
  // a car and a boat of the market are the very ones that drive and sail
  if (key === "good:car") return picture("thing:car");
  if (key === "good:boat") return picture("thing:yacht");
  if (kind === "mon") return { draw: (c) => (isHill(id) ? drawHill(c, id, 0, 0, false, 1) : drawMonument(c, id as MonumentId, 0, 0, false, 1)), reach: isHill(id) ? 170 : 130 };
  if (kind === "set") return { draw: (c) => drawStele(c, STELE[id], 0, 0, false), reach: 110 };
  if (kind === "coins") return { draw: id === "1" ? pouch : id === "2" ? chest : vault, reach: 60 };
  if (kind === "coin") return { draw: (c) => coin(c, 0, 0, 10, 0.94, 1.4), reach: 30 };
  // Orbit goods come down as "skyIron" and the like: all of them by satellite
  if (kind === "good") return { draw: inBox(GOODS[id] ?? (id.startsWith("sky") ? GOODS.satellite : GOODS.materials)), reach: 66 };
  if (kind === "place") return { draw: inBox(PLACES[id] ?? PLACES.other), reach: 66 };
  if (kind === "land") return { draw: inBox(land(id)), reach: 66 };
  if (kind === "civic") return { draw: (c) => drawCivic(c, id as CivicId, 0, 0, false, false, false), reach: 80 };
  if (kind === "work" || kind === "crew") return workPicture(kind, id, color);
  if (TECH_KINDS.includes(kind)) return techPicture(kind, id, color);
  if (kind === "home") return { draw: home, reach: 120 };
  return { draw: (c) => drawThing(c, id, 0, 0, 1, 1000, { hue: 205, unit: 1, color, still: true }), reach: 60 };
}
