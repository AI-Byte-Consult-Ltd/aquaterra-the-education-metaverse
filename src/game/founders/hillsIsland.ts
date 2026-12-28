/**
 * Expo Hills on the map: the picture of the bare land for this side of the map and time of day, and on it everything
 * that stands there, drawn as sharp as the view asks. Drawn once in squares and kept, so moving the map only copies them.
 */
import type { Rotation } from "../world/view";
import { drawHill, tools, type HillId } from "./hillsArt";
import type { ExpoUse } from "./expoGround";
import { HILLS, HILLS_TILES, type Hill } from "./hills";
import { drawThing, THING_BOX, THING_KINDS, type Foot } from "./hillsThings";
import type { AtPoint } from "./park";
import { PARK_MID } from "./monuments";

type Rot = Rotation;
type Cut = number[] | 1;
interface LandView {
  x: number; y: number; w: number; h: number; cuts: Record<string, Cut>;
  /** Which quarters of each border line and which tiles are not behind a hill. */
  seen: string; tiles: string;
}
interface Land {
  /** kind, x, y, height, size, variant, how far it reaches to the front, and the other end of a wall or a string. */
  things: number[][];
  towers: number[][];
  under: number[][];
  front: Partial<Record<HillId, number>>;
  /** Borders of the plots, a tile side each: tile x, y, 1 along x, five heights (-9: beyond the shore). */
  lines: number[][];
  /** Heights of the four corners of every tile, in the order of HILLS_TILES. */
  corners: number[];
  views: LandView[];
}
interface Item { depth: number; x0: number; x1: number; y0: number; y1: number; draw: (ctx: CanvasRenderingContext2D, night: boolean) => void }

const SIDE = 512;
/** A point of the first view of the map after r turns, from the middle of Expo Park. */
const turned = (x: number, y: number, r: Rot): [number, number] => (r === 0 ? [x, y] : r === 1 ? [-2 * y, x / 2] : r === 2 ? [-x, -y] : [2 * y, -x / 2]);
const footOf = (m: Hill, r: Rot): Foot => {
  const [x, y] = turned((m.dx - m.dy) * 16, (m.dx + m.dy) * 8, r);
  return { x, y, z: m.z };
};

/** Where the foot of every monument is on the map picture, the far ones first. */
export const hillSpots = (at: AtPoint): { m: Hill; px: number; py: number }[] =>
  HILLS.map((m) => {
    const { px, py } = at(PARK_MID.x + m.dx, PARK_MID.y + m.dy);
    return { m, px, py: py - m.z };
  }).sort((p, q) => p.py + p.m.z - q.py - q.m.z);

/** Leaves only what is not behind a hill: `cut` is how much of the foot is hidden, for six columns across. */
function above(ctx: CanvasRenderingContext2D, cut: Cut | undefined, x: number, y: number, half: number, draw: () => void) {
  if (cut === 1) return;
  if (!cut) return draw();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - half - 80, y - 400);
  ctx.lineTo(x - half - 80, y - cut[0] + (cut[0] ? 0 : 60));
  cut.forEach((c, i) => ctx.lineTo(x - half + (2 * half * i) / 5, y - c + (c ? 0 : 60)));
  ctx.lineTo(x + half + 80, y - cut[5] + (cut[5] ? 0 : 60));
  ctx.lineTo(x + half + 80, y - 400);
  ctx.closePath();
  ctx.clip();
  draw();
  ctx.restore();
}

export class HillsIsland {
  private land: Land | null = null;
  private asked = false;
  private pictures = new Map<string, HTMLImageElement>();
  private items = new Map<Rot, Item[]>();
  private squares = new Map<string, HTMLCanvasElement>();
  private mask = new Map<Rot, { data: Uint8ClampedArray; w: number; h: number }>();

  constructor(private onReady: () => void) {}

  /** Its names stand on the map only together with the island. */
  get ready() {
    return !!this.land && [...this.pictures.values()].some((p) => p.complete && p.naturalWidth > 0);
  }

  private picture(rot: Rot, night: boolean): HTMLImageElement | null {
    const key = `${rot}-${night ? "night" : "day"}`;
    let im = this.pictures.get(key);
    if (!im) {
      im = new Image();
      im.onload = () => {
        this.onReady();
        // the sides next to this one, so that a turn of the map finds them ready
        if (rot === this.rot) for (const d of [1, 3]) this.picture(((rot + d) % 4) as Rot, night);
      };
      // no network now: asked again a little later
      im.onerror = () => window.setTimeout(() => this.pictures.delete(key), 20_000);
      im.src = `${import.meta.env.BASE_URL}expo-hills/${key}.webp`;
      this.pictures.set(key, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  }
  private rot: Rot = 0;

  private load() {
    if (this.asked) return;
    this.asked = true;
    import("./hillsLand.json").then(
      (d) => {
        this.land = d.default as unknown as Land;
        this.onReady();
      },
      () => window.setTimeout(() => (this.asked = false), 20_000),
    );
  }

  private use: ExpoUse | null = null;
  private order: Map<string, number> | null = null;

  /** The corners of a tile of the island on the map picture, from the middle of Expo Park; null while it is out of sight. */
  tile(x: number, y: number, rot: Rot): [number, number][] | null {
    if (!this.land) return null;
    this.order ??= new Map(HILLS_TILES.map(([a, b], i) => [`${a},${b}`, i]));
    const i = this.order.get(`${x},${y}`);
    if (i === undefined || this.land.views[rot].tiles[i] === "0") return null;
    return [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([a, b], k) => {
      const dx = x + a - PARK_MID.x, dy = y + b - PARK_MID.y, [vx, vy] = turned((dx - dy) * 16, (dx + dy) * 8, rot);
      return [vx, vy - this.land!.corners[i * 4 + k]];
    });
  }

  /** Borders of the plots as they lie on the slopes. */
  private borders(ctx: CanvasRenderingContext2D, rot: Rot) {
    if (!this.use) return;
    const { lines, views } = this.land!, paths = new Map<string, Path2D>();
    lines.forEach(([x, y, along, ...z], i) => {
      const seen = parseInt(views[rot].seen[i], 16);
      if (!seen) return;
      const c = this.use!.border(x, y, !!along);
      let path = paths.get(c);
      if (!path) paths.set(c, (path = new Path2D()));
      const at = (k: number) => {
        const dx = x - 0.5 + (along ? k / 4 : 0) - PARK_MID.x, dy = y - 0.5 + (along ? 0 : k / 4) - PARK_MID.y, [vx, vy] = turned((dx - dy) * 16, (dx + dy) * 8, rot);
        return [vx, vy - z[k]] as const;
      };
      for (let k = 0; k < 4; k++) {
        if (!(seen & (1 << k))) continue;
        path.moveTo(...at(k));
        path.lineTo(...at(k + 1));
      }
    });
    for (const [c, path] of paths) {
      ctx.strokeStyle = "rgba(20,40,24,0.35)";
      ctx.lineWidth = 2;
      ctx.stroke(path);
      ctx.strokeStyle = c;
      ctx.lineWidth = 1.1;
      ctx.stroke(path);
    }
  }

  private standing(rot: Rot): Item[] {
    let list = this.items.get(rot);
    if (list) return list;
    list = [];
    const { things, towers, under, front, views } = this.land!;
    const { cuts } = views[rot];
    const flip = rot % 2 === 1;
    const at = (x: number, y: number, z: number): Foot => {
      const [vx, vy] = turned(x, y, rot);
      return { x: vx, y: vy, z };
    };
    // fields and houses take the place of the trees on their tiles
    const spots = this.use?.spots ?? [];
    const taken = (x: number, y: number) => {
      const dx = x / 32 + y / 16, dy = y / 16 - x / 32;
      return spots.some((s) => Math.abs(s.dx - dx) < 0.62 && Math.abs(s.dy - dy) < 0.62);
    };
    for (const s of spots) {
      if (!this.tile(s.dx + PARK_MID.x, s.dy + PARK_MID.y, rot)) continue;
      const f = at((s.dx - s.dy) * 16, (s.dx + s.dy) * 8, s.z), y = f.y - f.z;
      list.push({ depth: f.y + (s.house ? 0 : -7.5), x0: f.x - 40, x1: f.x + 40, y0: y - 90, y1: y + 14, draw: (ctx) => s.draw(ctx, f.x, y) });
    }
    things.forEach((t, i) => {
      const kind = THING_KINDS[t[0]], cut = cuts[i];
      if (cut === 1 || (t.length <= 7 && taken(t[1], t[2]))) return;
      const a = at(t[1], t[2], t[3]), b = t.length > 7 ? at(t[7], t[8], t[9]) : null;
      const [half, high] = THING_BOX[kind], s = t[4], x = b ? (a.x + b.x) / 2 : a.x, y = b ? Math.max(a.y, b.y) - Math.max(a.z, b.z) : a.y - a.z;
      const hidden = b ? Math.max(3, Math.abs(a.x - b.x) / 2) : (kind === "lamp" ? 2 : half) * s * 0.8;
      list!.push({
        depth: Math.max(a.y, b?.y ?? a.y) + t[6], x0: x - half * s, x1: x + half * s, y0: y - high * s, y1: y + (b ? 40 : 12) * s,
        draw: (ctx, night) => above(ctx, cut, x, y, hidden, () => drawThing(ctx, tools(ctx, night), kind, a, b, s, t[5], night, flip)),
      });
    });
    const stand = (id: HillId, f: Foot, zoom: number, half: number, high: number, reach: number, cut: Cut | undefined) => {
      if (cut === 1) return;
      const u = under[rot];
      const low = id === "aqueduct" ? (p: number) => u[Math.max(0, Math.min(20, Math.round((p / 2.2) * 10 + 10)))] / zoom - 1 : undefined;
      list!.push({
        depth: f.y + reach, x0: f.x - (half + 40) * zoom, x1: f.x + (half + 40) * zoom, y0: f.y - f.z - (high + 45) * zoom, y1: f.y - f.z + (half * 0.6 + 40) * zoom,
        draw: (ctx, night) => above(ctx, cut, f.x, f.y - f.z, half * zoom * 0.9, () => drawHill(ctx, id, f.x, f.y - f.z, night, zoom, { low, lit: true }, flip && (id === "aqueduct" || id === "bridge"))),
      });
    };
    for (const m of HILLS) if (m.id !== "greatwall") stand(m.id, footOf(m, rot), m.zoom, m.half, m.height, (front[m.id] ?? 0.3) * 8 * m.zoom, cuts[m.id]);
    towers.forEach(([x, y, z], i) => stand("greatwall", at(x, y, z), 1.2, 14 / (1.2 * 0.9), 34, 5, cuts[`tower${i}`]));
    list.sort((p, q) => p.depth - q.depth);
    this.items.set(rot, list);
    return list;
  }

  /** Is this point of the map picture on the island, its hills included? `ox`, `oy`: the middle of Expo Park there. */
  covers(wx: number, wy: number, ox: number, oy: number, rot: Rot): boolean {
    if (!this.land) return false;
    const v = this.land.views[rot], x = wx - ox - v.x, y = wy - oy - v.y;
    if (x < 0 || y < 0 || x >= v.w || y >= v.h) return false;
    let m = this.mask.get(rot);
    if (!m) {
      const im = this.picture(rot, false) ?? this.picture(rot, true);
      if (!im) return false;
      const c = document.createElement("canvas");
      [c.width, c.height] = [Math.ceil(v.w / 4), Math.ceil(v.h / 4)];
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(im, 0, 0, c.width, c.height);
      this.mask.set(rot, (m = { data: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height }));
    }
    return m.data[(Math.min(m.h - 1, Math.floor(y / 4)) * m.w + Math.min(m.w - 1, Math.floor(x / 4))) * 4 + 3] > 215;
  }

  /** Is this point on a watchtower of the wall? All of them are one monument. */
  onWall(wx: number, wy: number, ox: number, oy: number, rot: Rot): boolean {
    return !!this.land?.towers.some(([x, y, z]) => {
      const [tx, ty] = turned(x, y, rot);
      return Math.abs(wx - ox - tx) < 15 && wy < oy + ty - z + 6 && wy > oy + ty - z - 46;
    });
  }

  /** The box of the island on the map picture with its tallest towers, from the middle of Expo Park. */
  box(rot: Rot) {
    this.load();
    const v = this.land?.views[rot];
    return v ? { x0: v.x, x1: v.x + v.w, y0: v.y - 190, y1: v.y + v.h } : null;
  }

  /** Draws the part of the island that is on the canvas. The transform of `ctx` maps the map picture to device pixels. */
  draw(ctx: CanvasRenderingContext2D, ox: number, oy: number, rot: Rot, night: boolean, selected: string | null, use: ExpoUse) {
    this.rot = rot;
    if (use.key !== this.use?.key) {
      this.items.clear();
      this.squares.clear();
    }
    this.use = use;
    this.load();
    const im = this.picture(rot, night);
    if (!im || !this.land) return;
    const v = this.land.views[rot], t = ctx.getTransform(), density = t.a;
    const k = Math.min(16, Math.max(0.25, 2 ** Math.round(Math.log2(density)))), step = SIDE / k;
    const box = this.box(rot)!;
    const X = (x: number) => Math.round((x + ox) * t.a + t.e), Y = (y: number) => Math.round((y + oy) * t.d + t.f);
    const seen = { x0: Math.max(box.x0, -t.e / t.a - ox), x1: Math.min(box.x1, (ctx.canvas.width - t.e) / t.a - ox), y0: Math.max(box.y0, -t.f / t.d - oy), y1: Math.min(box.y1, (ctx.canvas.height - t.f) / t.d - oy) };
    let used = 0;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    for (let j = Math.floor(seen.y0 / step); j * step < seen.y1; j++)
      for (let i = Math.floor(seen.x0 / step); i * step < seen.x1; i++) {
        const key = `${rot}|${night}|${k}|${i}|${j}`;
        const c = this.squares.get(key) ?? this.square(im, v, rot, night, k, i * step, j * step);
        // the last used go to the end of the line, the oldest are dropped
        this.squares.delete(key);
        this.squares.set(key, c);
        used++;
        const [x, y] = [X(i * step), Y(j * step)];
        ctx.drawImage(c, x, y, X((i + 1) * step) - x, Y((j + 1) * step) - y);
      }
    for (const key of this.squares.keys()) {
      if (this.squares.size <= Math.max(16, used + 8)) break;
      this.squares.delete(key);
    }
    ctx.restore();
    const m = selected ? HILLS.find((h) => h.id === selected) : undefined;
    if (m) {
      const f = footOf(m, rot), r = Math.min(m.half + 8, 44) * m.zoom;
      ctx.strokeStyle = "rgba(160,250,255,0.95)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ox + f.x, oy + f.y - f.z, r, r / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private square(im: HTMLImageElement, v: LandView, rot: Rot, night: boolean, k: number, x: number, y: number) {
    const c = document.createElement("canvas");
    c.width = c.height = SIDE;
    const g = c.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.setTransform(k, 0, 0, k, -x * k, -y * k);
    g.drawImage(im, v.x, v.y, v.w, v.h);
    g.lineCap = "round";
    g.lineJoin = "round";
    this.borders(g, rot);
    const far = x + SIDE / k, low = y + SIDE / k;
    for (const it of this.standing(rot)) if (it.x1 > x && it.x0 < far && it.y1 > y && it.y0 < low) it.draw(g, night);
    return c;
  }
}
