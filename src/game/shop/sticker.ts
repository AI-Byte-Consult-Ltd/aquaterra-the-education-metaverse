/**
 * Any drawing of the world as a shop sticker: found, enlarged to fill its card, cut out along a dark outline
 * and set on a soft shadow. One style for a boat, a fir and a pyramid, without a separate picture for each.
 */
type C = CanvasRenderingContext2D;
/** Draws the thing with its foot at 0,0; `k` is how many pixels one unit takes now. */
export type Draw = (ctx: C, k: number) => void;

export const INK = "#17203a";
/** Fainter than this is a shadow, a glow or the edge of one: it stays out of the cut-out. */
const SOLID = 110;

const sheet = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

interface Box { x: number; y: number; w: number; h: number }

/** Where the solid part of a drawing lies, in its own units. `reach`: how far from the foot it may go. */
function bounds(draw: Draw, reach: number): Box | null {
  const n = 240;
  const k = n / (reach * 2);
  const c = sheet(n, n);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.setTransform(k, 0, 0, k, n / 2, n * 0.8);
  draw(ctx, k);
  const { data } = ctx.getImageData(0, 0, n, n);
  let [x0, y0, x1, y1] = [n, n, -1, -1];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (data[(y * n + x) * 4 + 3] > SOLID) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  return x1 < 0 ? null : { x: (x0 - n / 2) / k, y: (y0 - n * 0.8) / k, w: (x1 - x0 + 1) / k, h: (y1 - y0 + 1) / k };
}

const boxes = new Map<string, Box | null>();

/** Paints the sticker into a w × h box (CSS pixels) of a context already scaled by `dpr`. */
export function paintSticker(ctx: C, key: string, draw: Draw, w: number, h: number, dpr: number, reach = 60) {
  if (!boxes.has(key)) boxes.set(key, bounds(draw, reach));
  const box = boxes.get(key);
  if (!box) return;
  const ink = Math.max(1.6, Math.min(w, h) * 0.018);
  const pad = ink + 3;
  const drop = h * 0.05;
  const z = Math.min((w - pad * 2) / box.w, (h - pad * 2 - drop) / box.h);
  const left = (w - box.w * z) / 2;
  const top = h - drop - pad - box.h * z;
  const art = sheet(w * dpr, h * dpr);
  const a = art.getContext("2d", { willReadFrequently: true })!;
  a.setTransform(z * dpr, 0, 0, z * dpr, (left - box.x * z) * dpr, (top - box.y * z) * dpr);
  draw(a, z * dpr);
  const img = a.getImageData(0, 0, art.width, art.height);
  for (let i = 3; i < img.data.length; i += 4) if (img.data[i] < SOLID) img.data[i] = 0;
  a.putImageData(img, 0, 0);

  const line = sheet(art.width, art.height);
  const l = line.getContext("2d")!;
  for (let i = 0; i < 20; i++) {
    const t = (i / 20) * Math.PI * 2;
    l.drawImage(art, Math.cos(t) * ink * dpr, Math.sin(t) * ink * dpr);
  }
  l.globalCompositeOperation = "source-in";
  l.fillStyle = INK;
  l.fillRect(0, 0, line.width, line.height);

  ctx.save();
  const rx = Math.min(w * 0.46, (box.w * z) / 2);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, "rgba(16,28,60,0.38)");
  g.addColorStop(1, "rgba(16,28,60,0)");
  ctx.save();
  ctx.translate(w / 2, h - drop - pad * 0.6);
  ctx.scale(rx * 1.08, Math.max(4, drop * 1.3));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.drawImage(line, 0, 0, w, h);
  ctx.drawImage(art, 0, 0, w, h);
  ctx.restore();
}
