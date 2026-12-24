/**
 * What a founder's plot carries: a carved name plate and a lantern with the golden memorial ribbon.
 * The Friend of the World has a warm lantern, the Founding Citizen the rare blue one, the Keeper of the Light a golden one.
 * Vector drawing around (0, 0), so the map, the pictures of the sets and the plot window share it.
 */
export type FounderTier = 1 | 2 | 3;
export interface FounderMark { tier: FounderTier; name: string }

const GLASS: Record<FounderTier, [string, string, string]> = {
  1: ["rgb(255,214,112)", "rgb(255,248,214)", "255,196,96"],
  2: ["rgb(108,200,255)", "rgb(232,250,255)", "110,190,255"],
  3: ["rgb(255,196,64)", "rgb(255,252,224)", "255,214,92"],
};
/** Colour of the light of a founder's lantern, as "r,g,b". */
export const founderLight = (tier: FounderTier) => GLASS[tier][2];
export const founderGlass = (tier: FounderTier) => GLASS[tier][0];
export const FOUNDER_RIBBON = "#ffd76a";

/** A lantern about 12 units high hanging from (x, y). */
export function drawFounderLantern(ctx: CanvasRenderingContext2D, x: number, y: number, tier: FounderTier, night: boolean) {
  const [glass, core, light] = GLASS[tier];
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 6, 0, 0, 6, night ? 15 : 10);
  g.addColorStop(0, `rgba(${light},${night ? 0.85 : 0.5})`);
  g.addColorStop(1, `rgba(${light},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-15, -9, 30, 30);
  const metal = tier === 1 ? "rgb(58,50,46)" : "rgb(214,158,58)";
  ctx.strokeStyle = metal;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.arc(0, 1.1, 1.1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.moveTo(-3.1, 4);
  ctx.quadraticCurveTo(-0.9, 3.2, 0, 1.9);
  ctx.quadraticCurveTo(0.9, 3.2, 3.1, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2.8, 9, 5.6, 0.9);
  const q = ctx.createLinearGradient(-2.4, 0, 2.4, 0);
  q.addColorStop(0, glass);
  q.addColorStop(0.5, core);
  q.addColorStop(1, glass);
  ctx.fillStyle = q;
  ctx.beginPath();
  ctx.moveTo(-2.4, 4);
  ctx.lineTo(2.4, 4);
  ctx.lineTo(2, 9);
  ctx.lineTo(-2, 9);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 0.3;
  ctx.stroke();
  // the golden memorial ribbon, tied on the handle
  ctx.fillStyle = FOUNDER_RIBBON;
  ctx.strokeStyle = "rgba(120,72,12,0.7)";
  ctx.lineWidth = 0.18;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 2.3);
    ctx.lineTo(s * 2.9, 0.9);
    ctx.lineTo(s * 2.7, 3.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.2, 2.5);
    ctx.lineTo(s * 2.6, 6.6);
    ctx.lineTo(s * 1.5, 6.4);
    ctx.lineTo(0, 2.9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** A carved cedar plate with gilded letters, centred on (x, y); returns its half width. */
export function drawFounderPlate(ctx: CanvasRenderingContext2D, x: number, y: number, name: string, size = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.font = `italic 700 ${size}px Georgia, 'Noto Serif', serif`;
  const w = Math.min(size * 9, ctx.measureText(name).width) / 2 + size * 1.1;
  const h = size * 0.95;
  const board = (m: number) => {
    ctx.beginPath();
    ctx.moveTo(-w + m, -h + m);
    ctx.lineTo(w - m, -h + m);
    ctx.lineTo(w - size * 0.4 - m, 0);
    ctx.lineTo(w - m, h - m);
    ctx.lineTo(-w + m, h - m);
    ctx.lineTo(-w + size * 0.4 + m, 0);
    ctx.closePath();
  };
  const wood = ctx.createLinearGradient(0, -h, 0, h);
  wood.addColorStop(0, "rgb(142,86,48)");
  wood.addColorStop(1, "rgb(94,54,30)");
  board(0);
  ctx.fillStyle = wood;
  ctx.fill();
  board(size * 0.13);
  ctx.strokeStyle = "rgb(246,204,112)";
  ctx.lineWidth = size * 0.08;
  ctx.stroke();
  ctx.fillStyle = "rgb(255,226,154)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name, 0, size * 0.05, 2 * (w - size * 1.1));
  ctx.restore();
  return w;
}

/** The plate on its two legs with the lantern beside it; the feet stand at (x, y). */
export function drawFounderPost(ctx: CanvasRenderingContext2D, x: number, y: number, { tier, name }: FounderMark, night: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(1.5, 0.2, 11, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgb(84,54,32)";
  for (const s of [-4, 4]) ctx.fillRect(s - 0.4, -6, 0.8, 6);
  const w = drawFounderPlate(ctx, 0, -7, name);
  // the lantern on its own post at the end of the plate
  ctx.fillStyle = tier === 1 ? "rgb(84,54,32)" : "rgb(206,150,56)";
  ctx.fillRect(w + 1.2, -19, 0.9, 19);
  ctx.fillRect(w + 1.2, -19, 5, 0.7);
  drawFounderLantern(ctx, w + 5.6, -18.6, tier, night);
  ctx.restore();
}

/** Rows on the signpost of a stele at most; the rest is counted on the last one. */
const ROWS = 3;

/** What the signpost of a stele says: the newest names (given oldest first), and how many more there are. */
export function plateRows(names: string[], rows = ROWS): string[] {
  if (names.length <= rows) return names;
  if (rows < 2) return [`${names[names.length - 1]}  +${names.length - 1}`];
  return [...names.slice(1 - rows), `+${names.length - rows + 1}`];
}

/**
 * The names of a stele on the same carved plates as at a founder's home, one under another on two legs that stand at
 * (x, y). Returns the box it takes, for taps.
 */
export function drawNamePost(ctx: CanvasRenderingContext2D, x: number, y: number, rows: string[], size: number) {
  const step = size * 2.1;
  const foot = size * 1.1;
  const height = foot + rows.length * step;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(x + size * 0.3, y, size * 3, size * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgb(84,54,32)";
  for (const s of [-1, 1]) ctx.fillRect(x + s * size * 1.5 - size * 0.14, y - height + size * 0.4, size * 0.28, height - size * 0.4);
  let half = 0;
  rows.forEach((r, i) => {
    half = Math.max(half, drawFounderPlate(ctx, x, y - height + step * (i + 0.5), r, size));
  });
  ctx.restore();
  return { x0: x - half, x1: x + half, y0: y - height, y1: y };
}
