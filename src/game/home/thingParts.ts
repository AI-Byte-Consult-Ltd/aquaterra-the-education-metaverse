/** Small parts shared by the drawings of things: ground shadow, wheels, paint, water, and light on a shape. */
export type C = CanvasRenderingContext2D;

export interface ThingLook {
  /** Size of one sprite unit, when not the usual thingUnit. */
  unit?: number;
  /** Colour of the owner (hue) for vehicles and hulls. */
  hue: number;
  /** Atelier colour of a decor design, CSS colour. */
  color?: string | null;
  facing?: number;
  moving?: boolean;
  /** Something waits: catch to haul, goods delivered. */
  ready?: boolean;
  selected?: boolean;
  dim?: boolean;
  /** For a cut-out picture: no light beams, their edge would be drawn around. */
  still?: boolean;
  /** Golden lighthouse: its number. */
  n?: number;
}

export const shadow = (ctx: C, rx: number, ry = 2.4, a = 0.28) => {
  ctx.fillStyle = `rgba(0,0,0,${a})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
};
/** Three soft puffs behind the rear wheel, worked out from the clock: nothing to keep or update. */
export const dust = (ctx: C, time: number, x: number) => {
  ctx.fillStyle = "#e7dcc3";
  const a = ctx.globalAlpha;
  for (let i = 0; i < 3; i++) {
    const t = (time / 900 + i / 3) % 1;
    ctx.globalAlpha = a * 0.5 * (1 - t);
    ctx.beginPath();
    ctx.arc(x - t * 9, -1.5 - t * 2.5, 1 + t * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = a;
};
/** `spin`: the clock while driving (spokes turn), nothing when parked. */
export const wheel = (ctx: C, x: number, r: number, spin?: number | false) => {
  ctx.fillStyle = "#111827";
  ctx.beginPath();
  ctx.arc(x, -r, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#9ca3af";
  ctx.beginPath();
  ctx.arc(x, -r, r * (spin ? 0.66 : 0.45), 0, Math.PI * 2);
  ctx.fill();
  if (!spin) return;
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = r * 0.24;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = spin / 160 + (i * Math.PI) / 3;
    const dx = Math.cos(a) * r * 0.66;
    const dy = Math.sin(a) * r * 0.66;
    ctx.moveTo(x - dx, -r - dy);
    ctx.lineTo(x + dx, -r + dy);
  }
  ctx.stroke();
};
export const body = (ctx: C, hue: number, y0: number, y1: number) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `hsl(${hue},90%,66%)`);
  g.addColorStop(1, `hsl(${hue},80%,34%)`);
  return g;
};
export const water = (ctx: C, time: number, w: number) => {
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let x = -w; x <= w; x += 2) ctx.lineTo(x, 1.6 + Math.sin(time / 300 + x / 3) * 0.6);
  ctx.stroke();
};
export const bobbing = (ctx: C, time: number, look: ThingLook) => {
  ctx.translate(0, Math.sin(time / 380) * (look.moving ? 0.9 : 0.5));
  ctx.rotate(Math.sin(time / 520) * 0.04);
};

/** The current path in a colour, lit from the upper left: works for any CSS colour, so a design keeps its own. */
export const lit = (ctx: C, color: string | CanvasGradient, x0: number, x1: number, deep = 0.38) => {
  ctx.fillStyle = color;
  ctx.fill();
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, "rgba(255,255,255,0.34)");
  g.addColorStop(0.42, "rgba(255,255,255,0)");
  g.addColorStop(1, `rgba(12,20,52,${deep})`);
  ctx.fillStyle = g;
  ctx.fill();
};
/** A closed shape through points. */
export const poly = (ctx: C, ...p: number[]) => {
  ctx.beginPath();
  for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.closePath();
};
export const oval = (ctx: C, x: number, y: number, rx: number, ry = rx, turn = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
};
/** A round slab: side and top, as a plinth, a basin or a deck is seen from above. */
export const slab = (ctx: C, y: number, rx: number, ry: number, h: number, side: string, top: string) => {
  ctx.beginPath();
  ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI);
  ctx.lineTo(-rx, y - h);
  ctx.ellipse(0, y - h, rx, ry, 0, Math.PI, 0, true);
  ctx.closePath();
  lit(ctx, side, -rx, rx);
  oval(ctx, 0, y - h, rx, ry);
  ctx.fillStyle = top;
  ctx.fill();
};
/** A round pillar standing on y. */
export const pillar = (ctx: C, x: number, y: number, w: number, h: number, color: string) => {
  ctx.beginPath();
  ctx.rect(x - w / 2, y - h, w, h);
  lit(ctx, color, x - w / 2, x + w / 2);
};
/** Light around a lamp without a blur filter: the map draws many of them. */
export const glow = (ctx: C, x: number, y: number, r: number, rgb: string, a = 0.55) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  oval(ctx, x, y, r);
  ctx.fillStyle = g;
  ctx.fill();
};
export const line = (ctx: C, color: string, w: number, ...p: number[]) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.stroke();
};
