/** A piece of a district as it looks on the map: its own ground, what grows there and what stands there. */
import { REGIONS, type Biome } from "@/game/world/regions";
import type { Art, Brush } from "./brush";

const css = (c: readonly number[], k = 1) => `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(",")})`;
type Put = (b: Brush, x: number, y: number, color: string) => void;

const tree: Put = (b, x, y, c) => { b.f(`M${x - 2} ${y - 9} h4 V${y} h-4Z`, "#7a4a1e", x - 2, x + 2); b.b(x, y - 17, 10, c); };
const fir: Put = (b, x, y, c) => {
  b.f(`M${x - 2} ${y - 5} h4 V${y} h-4Z`, "#6b3d17", x - 2, x + 2);
  for (const [dy, w] of [[4, 11], [12, 8.6], [20, 6]]) b.f(`M${x} ${y - dy - 14} L${x + w} ${y - dy} H${x - w}Z`, c, x - w, x + w, 0.45);
};
const palm: Put = (b, x, y, c) => {
  b.s(`M${x} ${y} Q${x + 5} ${y - 12} ${x + 2} ${y - 25}`, "#a8703a", 4);
  for (const a of [-170, -130, -50, -10, 30, 150]) b.turn(x + 2, y - 25, a, () => b.f(`M${x + 2} ${y - 25} q8 -7 17 0 q-8 1 -17 0Z`, c, x, x + 18));
};
const cactus: Put = (b, x, y) => { b.s(`M${x} ${y} V${y - 24} M${x} ${y - 9} H${x - 8} V${y - 17} M${x} ${y - 13} H${x + 8} V${y - 21}`, "#3f8f4a", 6); b.s(`M${x - 1} ${y - 2} V${y - 23}`, "rgba(255,255,255,0.35)", 1.4); };
const acacia: Put = (b, x, y, c) => { b.s(`M${x} ${y} V${y - 13} L${x - 8} ${y - 22} M${x} ${y - 13} L${x + 8} ${y - 22}`, "#7a4a1e", 3.4); b.b(x, y - 25, 17, c, 6); };
const reed: Put = (b, x, y) => { for (const d of [-5, 0, 5]) { b.s(`M${x + d * 0.4} ${y} L${x + d} ${y - 20}`, "#5a8f3a", 2); b.b(x + d, y - 22, 2.4, "#8a5426", 5); } };
const lotus: Put = (b, x, y) => { b.o(x, y, 11, "#2f9e63", 5); for (const a of [-150, -120, -90, -60, -30]) b.turn(x, y, a, () => b.b(x + 6, y, 6, "#f9a8d4", 3)); };
const house = (roof: string, wall: string): Put => (b, x, y) => {
  b.p(`M${x - 15} ${y - 7} L${x} ${y} V${y - 15} L${x - 15} ${y - 22}Z`, wall);
  b.p(`M${x + 15} ${y - 7} L${x} ${y} V${y - 15} L${x + 15} ${y - 22}Z`, "rgba(0,0,0,0)");
  b.p(`M${x + 15} ${y - 7} L${x} ${y} V${y - 15} L${x + 15} ${y - 22}Z`, wall);
  b.p(`M${x + 15} ${y - 7} L${x} ${y} V${y - 15} L${x + 15} ${y - 22}Z`, "rgba(15,25,60,0.2)");
  b.p(`M${x - 18} ${y - 21} L${x} ${y - 12} L${x} ${y - 33}Z`, roof);
  b.p(`M${x + 18} ${y - 21} L${x} ${y - 12} L${x} ${y - 33}Z`, roof);
  b.p(`M${x + 18} ${y - 21} L${x} ${y - 12} L${x} ${y - 33}Z`, "rgba(15,25,60,0.25)");
  b.p(`M${x - 9} ${y - 4} v-9 l5 2.4 v9Z`, "#5a3416");
  b.p(`M${x + 5} ${y - 8} l6 -3 v-6 l-6 3Z`, "#ffe28a");
};
const tower = (h: number, c: string): Put => (b, x, y) => {
  b.p(`M${x - 9} ${y - 4.5} L${x} ${y} V${y - h} L${x - 9} ${y - h - 4.5}Z`, c);
  b.p(`M${x + 9} ${y - 4.5} L${x} ${y} V${y - h} L${x + 9} ${y - h - 4.5}Z`, "#35588f");
  b.p(`M${x - 9} ${y - h - 4.5} L${x} ${y - h - 9} L${x + 9} ${y - h - 4.5} L${x} ${y - h}Z`, "#dff2ff");
  for (let k = 8; k < h - 3; k += 7) b.s(`M${x - 7} ${y - k - 4} l5.4 2.7 M${x + 7} ${y - k - 4} l-5.4 2.7`, "#ffe9a0", 2.2);
};
const peak = (c: string, cap: string): Put => (b, x, y) => { b.f(`M${x - 24} ${y} L${x - 4} ${y - 38} L${x + 5} ${y - 38} L${x + 25} ${y}Z`, c, x - 24, x + 25, 0.5); b.f(`M${x - 11} ${y - 25} L${x - 4} ${y - 38} H${x + 5} L${x + 12} ${y - 25} L${x + 5} ${y - 29} L${x} ${y - 21} L${x - 5} ${y - 29}Z`, cap, x - 11, x + 12); };
const dune: Put = (b, x, y) => b.f(`M${x - 22} ${y} Q${x - 4} ${y - 20} ${x + 4} ${y - 14} Q${x + 10} ${y - 5} ${x + 22} ${y}Z`, "#f3cf86", x - 22, x + 22, 0.3);
const factory: Put = (b, x, y) => { b.f(`M${x + 6} ${y - 40} h8 V${y - 8} h-8Z`, "#c4553a", x + 6, x + 14); b.f(`M${x - 18} ${y} V${y - 18} l12 -8 v8 l12 -8 v8 l12 -8 V${y}Z`, "#8197b5", x - 18, x + 18); b.s(`M${x - 12} ${y - 9} h6 M${x - 1} ${y - 9} h6 M${x + 9} ${y - 9} h5`, "#ffe28a", 5); b.b(x + 12, y - 45, 6, "#dbe5ef"); };
const plane: Put = (b, x, y) => { b.turn(x, y - 24, -14, () => { b.f(`M${x - 24} ${y - 27} Q${x + 16} ${y - 33} ${x + 24} ${y - 24} Q${x + 16} ${y - 18} ${x - 20} ${y - 21}Z`, "#f7fbff", x - 24, x + 24); b.f(`M${x - 24} ${y - 27} l-4 -12 h7 l7 11Z M${x - 4} ${y - 23} l-12 14 h7 l14 -14Z`, "#e4364b", x - 28, x + 8); }); };
const crystal: Put = (b, x, y) => { b.f(`M${x} ${y} L${x - 9} ${y - 12} L${x} ${y - 36} L${x + 9} ${y - 12}Z`, "#c084fc", x - 9, x + 9); b.p(`M${x} ${y - 2} L${x - 7} ${y - 13} L${x} ${y - 32}Z`, "rgba(255,255,255,0.45)"); };
const rainbow: Put = (b, x, y) => ["#ef4444", "#fb923c", "#fde047", "#4ade80", "#38bdf8", "#a78bfa"].forEach((c, i) => b.s(`M${x - 30 + i * 3.4} ${y} A${30 - i * 3.4} ${36 - i * 3.4} 0 0 1 ${x + 30 - i * 3.4} ${y}`, c, 4));

type Spot = [Put, number, number];
/** What stands on the piece, from the back to the front. Tree colours come from the region itself. */
const SCENES: Record<Biome, Spot[]> = {
  metropolis: [[tower(48, "#7fb2e6"), 50, 46], [tower(34, "#9cc8ea"), 28, 58], [tower(28, "#86bbe8"), 71, 58], [tree, 50, 76]],
  volcanic: [[peak("#5a4444", "#ff6a2a"), 52, 60], [tree, 22, 66], [tree, 76, 70]],
  woodland: [[fir, 50, 44], [fir, 32, 54], [fir, 68, 54], [fir, 20, 64], [fir, 50, 64], [fir, 80, 64], [fir, 36, 76], [fir, 64, 76]],
  dunes: [[dune, 60, 50], [dune, 32, 62], [dune, 62, 74]],
  industrial: [[factory, 54, 58], [tower(18, "#b0bccb"), 26, 68], [tree, 74, 74]],
  airport: [[plane, 52, 60], [tower(24, "#e4eef8"), 24, 62], [tree, 74, 74]],
  deco: [[tree, 30, 50], [house("#2f6f6a", "#fdf0d2"), 56, 64], [tree, 26, 68], [tree, 80, 68]],
  temperate: [[tree, 56, 46], [house("#d8563a", "#fff0cf"), 42, 66], [tree, 74, 64], [tree, 58, 82]],
  tundra: [[peak("#8ea3c0", "#ffffff"), 58, 54], [fir, 26, 62], [house("#f4f9ff", "#a5764a"), 56, 78]],
  desert: [[cactus, 68, 56], [house("#d99a5a", "#f1c88a"), 42, 64], [cactus, 62, 82]],
  jungle: [[palm, 50, 46], [tree, 30, 56], [palm, 72, 58], [tree, 52, 66], [palm, 30, 74], [tree, 68, 78]],
  savanna: [[acacia, 62, 54], [acacia, 30, 66], [house("#c08a3a", "#e8c48a"), 66, 78]],
  wetland: [[reed, 30, 56], [house("#6b8f5a", "#c79a63"), 56, 58], [lotus, 36, 72], [lotus, 66, 78]],
  autumn: [[tree, 50, 46], [tree, 28, 58], [house("#7a4a2a", "#e9c79a"), 58, 68], [tree, 34, 78]],
  blossom: [[tree, 50, 46], [tree, 26, 60], [house("#c0392b", "#fff4e6"), 60, 68], [tree, 38, 80]],
  oceania: [[palm, 40, 54], [palm, 66, 60], [house("#18a9d6", "#fffaf0"), 46, 78]],
  isles: [[peak("#7c8f7a", "#b9d49a"), 54, 54], [tree, 26, 64], [house("#2476c7", "#fffaf0"), 58, 78]],
  palms: [[palm, 50, 48], [palm, 28, 62], [palm, 72, 64], [palm, 48, 80]],
  incognita: [[peak("#7f8a90", "#e6ecf4"), 54, 54], [fir, 26, 64], [tree, 74, 68], [fir, 48, 80]],
  signal: [[peak("#9e9282", "#dee0e2"), 54, 54], [fir, 26, 64], [tree, 74, 68], [fir, 48, 80]],
};
const WET: Biome[] = ["wetland"];

const NAMES = new Map<string, Biome>((Object.keys(REGIONS) as Biome[]).flatMap((k) => REGIONS[k].names.map((n) => [n, k] as [string, Biome])));
/** Kind of land of a district by its name; the western shores are named after the district they continue. */
export const landKind = (name: string): string => (/^(Rainbowland|Prism)/.test(name) ? "rainbow" : NAMES.get(name) ?? NAMES.get(name.replace(/ West$/, "")) ?? "temperate");

export const land = (kind: string): Art => (b) => {
  const biome = (kind in SCENES ? kind : "blossom") as Biome;
  const { ground, sea } = REGIONS[biome] as { ground: (typeof REGIONS)[Biome]["ground"]; sea?: boolean };
  const top = WET.includes(biome) ? "#5fb7c9" : css(ground.land);
  if (sea) {
    b.p("M-4 66 L50 39 L104 66 L50 93Z", "#2bb3dd");
    b.p("M-4 66 L50 93 V101 L-4 74Z", "#1a84b8");
    b.p("M104 66 L50 93 V101 L104 74Z", "#126493");
    b.f("M10 66 L50 46 L90 66 L50 86Z", css(ground.beach), 10, 90, 0.12);
    b.f("M17 66 L50 49.5 L83 66 L50 82.5Z", top, 10, 90, 0.12);
  } else {
    b.f("M2 66 L50 42 L98 66 L50 90Z", top, 2, 98, 0.14);
    b.p("M2 66 L50 90 V101 L2 77Z", css(ground.mountain, 1.1));
    b.p("M98 66 L50 90 V101 L98 77Z", css(ground.mountain, 0.78));
    b.p("M2 66 L50 90 L98 66 V69 L50 93 L2 69Z", css(ground.hill, 0.9));
  }
  // drawn a little smaller, so that trees of the edge stay on the piece
  if (kind === "rainbow") rainbow(b, 50, 62, "");
  for (const [put, x, y] of kind === "rainbow" ? ([[crystal, 28, 72], [crystal, 72, 72], [tree, 50, 82]] as Spot[]) : SCENES[biome]) put(b, x, y, css(ground.tree, 1.12));
};
