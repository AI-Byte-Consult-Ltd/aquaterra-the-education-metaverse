/** How Signal Isle looks on the map: its ground, its trees, and the cloud over it until the residents lift it. */
import { drawThing, THING_BOX, type ThingKind } from "../founders/hillsThings";
import { tools } from "../founders/hillsArt";
import type { Kind, World } from "./generator";
import { baseColor, shade, type RGB } from "./palette";
import { isleNoise, isleTiles, SIGNAL, TOWER_AT, type IsleTile } from "./signalIsle";
import { makeBank, type Bank, type Puff } from "./signalMist";
import { onDisk, tileAt } from "./tiles";

const ROCK: RGB = [164, 142, 116], EARTH: RGB = [128, 108, 78];
const near = (x: number, y: number) => Math.hypot(x - TOWER_AT.x, y - TOWER_AT.y);
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How high the cloud stands over a place of the isle; over the tower it leaves only the tip free. */
const cloudTop = (t: IsleTile) => 22 + smooth(0, 26, t.shore) * 170 + 120 * Math.exp(-((near(t.x, t.y) / 14) ** 2));
const hash = (x: number, y: number, k = 0) => ((Math.imul(x + 311, 73856093) ^ Math.imul(y + 733, 19349663) ^ Math.imul(k + 7, 83492791)) >>> 0) % 1000 / 1000;

export class SignalScene {
  /** Number of its district, or -1 in a world without the isle. */
  readonly district: number;
  readonly tiles = new Map<number, IsleTile>();
  /** The sea around it, by tile: 1 shallow, 2 deeper. */
  readonly coast = new Map<number, 1 | 2>();
  veiled = false;
  /** When the cloud began to lift before the resident's eyes. */
  lifting: number | null = null;
  private bank: { key: string; banks: [Bank, Bank] } | null = null;
  private sprites = new Map<string, HTMLCanvasElement>();

  constructor(private world: World) {
    this.district = world.districts.findIndex((d) => d.biome === SIGNAL);
    if (this.district < 0) return;
    const n = world.size;
    for (const t of isleTiles()) this.tiles.set(tileAt(n, t.x, t.y), t);
    let edge = isleTiles().map((t) => [t.x, t.y]);
    for (let ring = 1; ring <= 5; ring++) {
      const next: number[][] = [];
      for (const [x, y] of edge)
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + a, Y = y + b, i = tileAt(n, X, Y);
          if (i < 0 || !onDisk(n, X, Y) || this.tiles.has(i) || this.coast.has(i) || world.height[i] >= 0) continue;
          this.coast.set(i, ring < 2 || (ring === 2 && hash(X, Y) > 0.4) ? 1 : 2);
          next.push([X, Y]);
        }
      edge = next;
    }
  }

  /** Ground of its tiles and of the shallows around: top and the two cliff faces. */
  colours(i: number, kind: Kind, day: number): [string, string, string] | null {
    const t = this.tiles.get(i);
    if (!t || this.veiled) return null;
    const c = baseColor(kind, "signal");
    if (kind === "lake" || kind === "river") return [shade(c, day), shade(c, day, 0.7), shade(c, day, 0.6)];
    const n = this.world.size;
    const drop = t.z - Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => this.tiles.get(tileAt(n, t.x + a, t.y + b))?.z ?? 0));
    // patches of lighter and darker grass, a little grain on every tile
    const patch = 0.9 + 0.2 * isleNoise(t.x / 6 + 40, t.y / 6) + 0.05 * (hash(t.x, t.y) - 0.5);
    // grass climbs the gentler rocks
    const moss = kind === "mountain" ? smooth(0.45, 0.62, isleNoise(t.x / 4, t.y / 4 + 60)) * (t.z < 130 ? 0.75 : 0.25) : 0;
    const g = baseColor("forest", "signal");
    const top = c.map((v, k) => v + (g[k] - v) * moss) as RGB;
    // under the trees
    if (kind === "forest") for (let k = 0; k < 3; k++) top[k] *= 0.8;
    const wall = drop > 8 ? ROCK : EARTH, w = 0.94 + 0.14 * isleNoise(t.x / 3, t.y / 3 + 9);
    return [shade(top, day, patch), shade(wall, day, 0.98 * w), shade(wall, day, 0.66 * w)];
  }

  /** What grows on a tile: kind, offset in map pixels, size, variant; farthest first. */
  plants(i: number, many: boolean): [ThingKind, number, number, number, number][] {
    const t = this.tiles.get(i);
    if (!t || t.kind === "lake" || t.kind === "river" || t.kind === "peak" || near(t.x, t.y) < 4.5) return [];
    const h = (k: number) => hash(t.x, t.y, k);
    const low = t.z < 24 && t.shore < 7;
    const kind = (k: number): ThingKind =>
      low ? (h(k) < 0.8 ? "palm" : "round") : t.z > 66 ? (h(k) < 0.85 ? "pine" : "cypress") : isleNoise(t.x / 8 + 20, t.y / 8) > 0.56 ? "pine" : h(k) < 0.84 ? "round" : h(k) < 0.93 ? "cypress" : h(k) < 0.97 ? "bamboo" : "blossom";
    const one = (k: number, dx: number, dy: number): [ThingKind, number, number, number, number] => [kind(k), dx + (h(k + 20) - 0.5) * 7, dy + (h(k + 30) - 0.5) * 4, 0.95 + h(k + 40) * 0.45, Math.floor(h(k + 50) * 4)];
    if (t.kind === "forest") return many ? [one(1, 1, -4), one(2, -7, 0), one(3, 6, 2)] : [one(1, 0, 0)];
    if (t.kind === "beach") return h(1) < 0.13 ? [one(1, 0, 0)] : [];
    return h(1) < (t.kind === "mountain" ? 0.1 : 0.05) ? [one(1, 0, 0)] : [];
  }

  /** A plant with its foot at (x, y). */
  plant(ctx: CanvasRenderingContext2D, x: number, y: number, [kind, dx, dy, s, v]: [ThingKind, number, number, number, number], night: boolean) {
    const key = `${kind}${v}${night}`, [half, high] = THING_BOX[kind], w = half + 3, h = high + 3, F = 3;
    let c = this.sprites.get(key);
    if (!c) {
      c = document.createElement("canvas");
      c.width = w * 2 * F;
      c.height = (h + 5) * F;
      const g = c.getContext("2d")!;
      g.setTransform(F, 0, 0, F, w * F, h * F);
      drawThing(g, tools(g, night), kind, { x: 0, y: 0, z: 0 }, null, 1, v, night, false);
      this.sprites.set(key, c);
    }
    ctx.drawImage(c, x + dx - w * s, y + dy - h * s, w * 2 * s, (h + 5) * s);
  }

  /** Is this point (map pixels above tile reach e) inside the cloud? `tile`: the world tile seen at height e. */
  inCloud(i: number, e: number) {
    const t = this.tiles.get(i);
    return !!t && cloudTop(t) >= e;
  }

  /** The cloud for this side of the map and this light: what lies behind the tower, and what lies before it. */
  cloud(sea: (x: number, y: number) => { px: number; py: number }, rot: number, day: number): [Bank, Bank] {
    const key = `${rot}|${Math.round(day * 10)}`;
    if (this.bank?.key !== key) {
      const puffs: Puff[] = [];
      for (const t of this.tiles.values())
        if ((t.x & 3) === 0 && (t.y & 3) === 0 || t.shore < 1.6 && hash(t.x, t.y) < 0.22) puffs.push({ ...sea(t.x + hash(t.x, t.y, 3) * 3, t.y + hash(t.x, t.y, 4) * 3), top: cloudTop(t) });
      const foot = sea(TOWER_AT.x, TOWER_AT.y).py, light = Math.round(day * 10) / 10;
      this.bank = { key, banks: [makeBank(puffs.filter((p) => p.py <= foot), light), makeBank(puffs.filter((p) => p.py > foot), light)] };
    }
    return this.bank.banks;
  }
}
