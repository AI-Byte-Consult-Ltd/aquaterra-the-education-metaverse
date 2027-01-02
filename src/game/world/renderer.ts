import type { MapTitle } from "@/game/nobility/hooks";
import { KINDS, type Kind, type Plot, type World } from "./generator";
import { landmarkFor, SECOND_TOWER } from "./landmarks";
import { builtBuilding, buildingsFor, type Building, type BuildingStyle, type Built, type Tower } from "./buildings";
import { drawLanternPier, drawLanternShine, lanternShine, lanternTiles, pierBench, type PierTile } from "../lanterns/pier";
import { ribbonHex, type Lantern, type Ribbon } from "../lanterns/api";
import { cottagePalette, drawCottage, type CottagePalette } from "./cottages";
import { LAGOON, baseColor, daylight, shade, spaceColor, treeColor, type RGB } from "./palette";
import { groundTurnMatrix, toViewPoint, turn, viewMaps, type Rotation } from "./view";
import { RIM_SEA, inRing, onDisk, tileAt, tileCount, tileX, tileY } from "./tiles";
import { CIVIC, civicHit, drawCivic, type CivicId } from "./civic";
import { STELES, drawStele, steleHit, type SteleId } from "../founders/steles";
import { MONUMENTS, PARK, PARK_MID, PARK_NAME, PARK_ZOOM, inPark, monumentHit, type MonumentId } from "../founders/monuments";
import { drawPark, monumentSpots, parkFront, WALL_ZOOM, wallSpot } from "../founders/park";
import { drawFireworks, WALL } from "../hundred/art";
import { drawStraitBridge, roadAt, straitBridgeHit, straitBridgeTop } from "./straitBridge";
import { drawStoneBridge, stoneBridgeHit, stoneBridgeTop, stoneRoadAt } from "./stoneBridge";
import { SignalScene } from "./signalScene";
import { drawBeacon, drawSignalTower, SIGNAL_TOWER } from "./signalTower";
import { isleTiles, TOWER_AT } from "./signalIsle";
import { drawCrystalBridge, type ExpoUse } from "../founders/expoGround";
import { HILLS_MID, HILLS_NAME, inHills, isHill, type AnyMonument } from "../founders/hills";
import { HillsIsland, hillSpots } from "../founders/hillsIsland";
import { drawFounderPlate, drawFounderPost, drawNamePost, plateRows, type FounderMark } from "../founders/post";
import { drawSaleSign, drawSaleTag, type PlotSale } from "../agency/sign";
import { nameColor } from "@/game/plus/colors";
import { drawFind } from "@/game/forage/sprites";
import type { MapFind } from "@/game/forage/useForest";
import { drawTrail, type Point, type TripPlayer } from "../travel/drop";
import { drawVehicle, flightHeight, isVehicle } from "../travel/vehicles";
import { isWater, type Mode } from "../travel/network";
import { ashore } from "../travel/ashore";
import { drawFieldTile, fieldStage, fieldTint, type FieldStage, type MapField } from "../farm/map";
import { drawAvatar, drawCompanion, seed, type AvatarStyle } from "../residents/avatars";
import { walkerAt, type Walker } from "../orders/workers";
import { drawRaft, drawWorker } from "../orders/outfits";
import { drawCaravan } from "../caravan/draw";
import { fogLand, isFogDistrict, isFogTile } from "./fog";
import { drawThing, drawTripLabel, roadUnit, thingUnit } from "../home/sprites";
import { convoys, thingAt, type Thing } from "../home/things";
import { winterOn } from "../winter/season";
import { drawSignature } from "./signature";
import { drawFir, drawLights, drawSnowfall, snowed } from "../winter/draw";

export const TW = 32;
export const TH = 16;
const TOWER_HEIGHT = 300;
const MIN_SCALE = 0.05;
/** Tiles of uncharted sea under mist around the known world on each side, reserved for future lands. */
export const FRONTIER_MARGIN = 50;
/** Height of the ice wall at the rim, its tallest peaks, in world pixels at scale 1. */
const WALL_PX = 340;
/** Thickness of the disk's edge, over which the sea pours into space. */
const RIM_PX = 260;
/** Depth of the rock the disk rests on, hanging into space. */
const ROOT_PX = 8200;
const MAX_SCALE = 4;
/** From this zoom on the names stand before the steles. */
const STELE_NAMES_SCALE = 1.1;
/** Below this zoom the whole world is drawn from one pre-rendered image. */
const OVERVIEW_SCALE = 0.3;

export interface Camera {
  cx: number;
  cy: number;
  scale: number;
}

export type Pick = { kind: "find"; slot: number } | { kind: "caravan" } | { kind: "bridge"; isle?: boolean } | { kind: "resident"; handle: string } | { kind: "lanterns"; district: string } | { kind: "thing"; id: string } | { kind: "plot"; plotId: number } | { kind: "tower"; id?: "second-light" } | { kind: "civic"; id: CivicId } | { kind: "stele"; id: SteleId } | { kind: "monument"; id: AnyMonument } | { kind: "park" } | { kind: "wall" } | { kind: "hills" } | { kind: "tile"; tile: Kind; x: number; y: number; district: number } | null;

/** From this zoom on the finds of the forest are seen and can be picked. */
const FIND_SCALE = 0.5;

const isoX = (x: number, y: number) => ((x - y) * TW) / 2;
const isoY = (x: number, y: number) => ((x + y) * TH) / 2;

/** Height of one floor of a house in screen pixels at scale 1. */
const FLOOR_PX = 5;
/** From this zoom on the district names are out of the screen and the place line of the map takes over. */
const PLACE_SCALE = 0.55;
/** How far from the middle of the screen (tiles) a plot still names the place. */
const PLACE_REACH = 9;
/** The dot in the middle of the map: how long it stays after the map stops, and how long it fades (ms). */
const DOT_STAY = 900;
const DOT_FADE = 900;
/** Skyscrapers use the First Light Tower's scale: 108 floors = TOWER_HEIGHT. */
const TOWER_FLOOR_PX = TOWER_HEIGHT / 108;
/** The Second Light Tower on the same scale of floors. */
const SECOND_HEIGHT = TOWER_FLOOR_PX * SECOND_TOWER.floors;
/** Gap left on the outer edges of a skyscraper, as a share of a tile (sidewalk). */
const TOWER_INSET = 0.14;

const WATER: Kind[] = ["deep", "ocean", "shallow", "lake", "river"];
/** Length of the animated 90° turn of the map, ms. */
const TURN_MS = 420;
/** How high the selected plot rises, in world pixels, and how long it takes. */
const LIFT_PX = 14;
const LIFT_MS = 320;

/** How much of a tile the holiday snow covers: a dusting in warm lands, more in the hills; roads are cleared. */
function snowShare(k: Kind, biome: string, i: number): number {
  const patch = (((i * 2654435761) >>> 0) % 9) / 90;
  if (k === "land" || k === "forest" || k === "hill" || k === "mountain" || k === "peak") {
    const warm = biome === "palms" || biome === "oceania" || biome === "desert" || biome === "savanna";
    return (warm ? 0.7 : 0.84) + patch;
  }
  return k === "beach" ? 0.45 : 0.14;
}

/** Isometric renderer for an AquaTerra World on a 2D canvas. */
export const OWNED_LOOK: Record<"mine" | "others", { fill: string | null; edge: string | null; width: number }> = {
  mine: { fill: "rgba(120,255,225,0.12)", edge: "rgba(150,255,235,0.95)", width: 1.6 },
  others: { fill: null, edge: "rgba(255,255,255,0.38)", width: 1 },
};

export class WorldRenderer {
  private ctx: CanvasRenderingContext2D;
  private ground: HTMLCanvasElement;
  private gctx: CanvasRenderingContext2D;
  /** Expo Park on a sheet of its own, laid over the borders of the plots behind it; null while it is out of sight. */
  private parkTop: HTMLCanvasElement | null = null;
  private groundKey = "";
  private daylightAt = 0;
  private lanternsKey = "";
  private nftKey = "[]";
  /** The land or the NFT buildings changed: the houses are placed anew even if their list is the same. */
  private stale = false;
  /**
   * The whole world drawn once, which takes seconds on a phone: the last two are kept by what they show, also when the
   * map page closes, so coming back to the map, turning back or a refresh that changed nothing draws nothing anew.
   */
  private static overviews = new WeakMap<World, Map<string, HTMLCanvasElement>>();
  /** Pictures of signature skyscrapers, the one used last at the end. */
  private static signatures = new Map<string, HTMLCanvasElement>();
  private builtKey = "";
  private overviewOrigin = { x: 0, y: 0 };
  private kinds: Kind[];
  private elev: Float32Array;
  private top: string[] = [];
  private left: string[] = [];
  private right: string[] = [];
  private tree: string[] = [];
  private day = 1;
  private sky = "";
  private dpr = 1;
  private width = 0;
  private height = 0;
  camera: Camera = { cx: 0, cy: 0, scale: 0.2 };
  /** Winter holidays (src/game/winter): the land under snow, lights on houses, a fir in every garden. */
  private winter = winterOn();
  /** Snow falling over the view (the world map only; residents can switch it off). */
  snowfall = false;
  /** District and street names over the map (off on the start screen). */
  showLabels = true;
  selectedPlot: number | null = null;
  /** Where on the screen the place line reads the map, and when the map last moved there. */
  private placeY: number | null = null;
  private sitting: { x: number; y: number } | null = null;
  private dotCam = { cx: 0, cy: 0, scale: 0, at: -Infinity };
  /** The selected plot rises out of the map like a tile (off in close-up views such as the plot window). */
  liftSelected = true;
  private lift = { id: null as number | null, start: 0 };
  hoverPlot: number | null = null;
  /** Plots with an owner: true for the signed-in resident's own land. */
  owned: Map<number, boolean> = new Map();
  towerSelected = false;
  /** The Second Light Tower is selected. */
  secondSelected = false;
  /** Seat of government picked on the map, and seats with open votes (a light on the roof). */
  selectedCivic: CivicId | null = null;
  busyCivic: Set<CivicId> = new Set();
  /** Plots with an open arcade attraction: a pulsing sign over the plot (NICS AI's in cyan). */
  attractions: Map<number, { ai: boolean; glyph: string }> = new Map();
  /** Names shown over the seats of government when zoomed in. */
  civicLabels: Partial<Record<CivicId, string>> = {};
  steleLabels: Partial<Record<SteleId, string>> = {};
  selectedStele: SteleId | null = null;
  /** Names on the signposts at the steles, oldest first. */
  steleNames: Partial<Record<SteleId, string[]>> = {};
  private stelePosts: { id: SteleId; x0: number; x1: number; y0: number; y1: number }[] = [];
  /** Expo Park: the names of the monuments, their owners, and what the plate of a free one says. */
  monumentLabels: Partial<Record<AnyMonument, string>> = {};
  monumentOwners: Partial<Record<AnyMonument, string>> = {};
  monumentFree = "";
  /** The wall of the 100 Founders of 2027: the numbers taken and what is written under it; null while there is none. */
  private wall: { taken: Set<number>; label: string } | null = null;
  /** Evenings with fireworks over the city. */
  fireworks = false;
  /** The resident asked the device for less motion. */
  private still = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  selectedMonument: AnyMonument | null = null;
  /** Expo Hills beside the park; its pictures come when it is first in sight. */
  private hills = new HillsIsland(() => (this.groundKey = ""));
  private expoPlots: Plot[];
  /** The owners there as the ground shows them. */
  private expoOwned: Map<number, boolean> | null = null;
  private expoOwners = "";
  private monumentPosts: { id: AnyMonument; x0: number; x1: number; y0: number; y1: number }[] = [];
  /** Plots of residents with a founder set: a name plate and a lantern stand there. */
  private founders: ReadonlyMap<number, FounderMark> = new Map();
  /** Plots their owners sell: a board with the price stands there. The word on it, in the language of the page. */
  sales: ReadonlyMap<number, PlotSale> = new Map();
  saleWord = "FOR SALE";
  /** What can be gathered in the forest today. */
  finds: readonly MapFind[] = [];
  /** The signed-in resident's drop: where it stands (world tiles), its colour and label. */
  player: { x: number; y: number; hue: number; label: string; style?: AvatarStyle } | null = null;
  /** Other residents (real ones, from the server), already spread around shared spots: world tiles, fractional. */
  residents: { key: string; fx: number; fy: number; style: AvatarStyle; hue: number; name: string; handle?: string | null; online: boolean; companion?: string | null; rank?: number | null; color?: string | null }[] = [];
  /** Titles and arms: the other residents by @handle, and mine. */
  titles: { byHandle: Map<string, MapTitle>; mine: MapTitle | null } = { byHandle: new Map(), mine: null };
  /** My career rank: my avatar wears its regalia. */
  myRank = 0;
  /** My AI companion (NICS AI Agent), floating beside me. */
  myCompanion: string | null = null;
  showResidents = true;
  /** What residents own, standing on their plots (src/game/home): vehicles, boats, decor. */
  things: Thing[] = [];
  selectedThing: string | null = null;
  /** Colour of my things (my avatar's hue). */
  thingHue = 200;
  /** Server clock minus this device's clock, seconds: trips are timed by the server. */
  thingSkew = 0;
  /** "2 h 10 min" for the label over a vehicle on its way. */
  tripLeft: ((seconds: number) => string) | null = null;
  /** Things that can be picked on the map (off in the plot window, where the panel lists them). */
  pickThings = true;
  private ownedCache: { owned: Map<number, boolean>; rot: Rotation; mine: { fill: Path2D; edge: Path2D; inner: Path2D }; others: { fill: Path2D; edge: Path2D; inner: Path2D } } | null = null;
  private liftNow = { id: null as number | null, h: 0 };
  /** NPC workers walking between the homes and workplaces of their owner (server/city). */
  workers: Walker[] = [];
  /** A trip being played: the drop moves along it, the camera follows while `follow` is on. */
  trip: TripPlayer | null = null;
  follow = false;
  /** Which way the vehicle of a trip faces on screen, and the last height of a flight (for the pitch). */
  private facing = 1;
  private lastLift = 0;
  /** Harbours, marked on the shore when zoomed in. */
  ports: Point[] = [];
  /** The Star Caravan while the merchant is in town (server/caravan): where it camps, world tiles. */
  caravan: { x: number; y: number; label: string } | null = null;
  /** Terra Incognita: drifting mist over the uncharted land (puffs in world tiles), and its label. */
  private fog = { puffs: [] as { x: number; y: number; r: number; ph: number }[], label: null as { x: number; y: number } | null };
  private fogTile: Uint8Array;
  /** The bridge being built across the strait (City Projects): progress 0..1, from the server. */
  bridge: { from: Point; to: Point; pct: number; label: string } | null = null;
  /** The stone bridge to Signal Isle, the same way. */
  isleBridge: { from: Point; to: Point; pct: number; label: string } | null = null;
  /** Where the signs with their names were drawn last, for taps. */
  private bridgeSign: { x0: number; y0: number; x1: number; y1: number } | null = null;
  private isleSign: { x0: number; y0: number; x1: number; y1: number } | null = null;
  /** Names on the cloud over Signal Isle. */
  isleLabels: [string, string] = ["UNCHARTED ISLE", "Under the mist"];
  private isle: SignalScene;
  private islePicture: { key: string; c: HTMLCanvasElement; x: number; y: number } | null = null;
  /** Draw a preview house on every plot. */
  private showBuildings = true;
  private buildings: (Building | null)[];
  private second: Plot | null = null;
  /** Plots whose building a resident changed (built, raised, cleared). */
  private builtIds = new Set<number>();
  /** Crypto.com NFT buildings placed on plots (server/nft): shown where no resident building stands. */
  private nftLooks = new Map<number, Building>();
  private lastBuilt = new Map<number, Built>();
  /** Farms: what grows on each plot and how far it has grown. */
  private fields = new Map<number, { f: MapField; s: { grow: number; stage: FieldStage } }>();
  private fieldsKey = "";
  /** Piers on the water: deck tile -> what to draw (from server/build/piers.sql via setPiers). */
  private pierAt = new Map<number, { level: number; head: boolean; pub: boolean; building: boolean; boat: boolean }>();
  private piersKey = "";
  /** The Lantern Pier (src/game/lanterns): deck tile -> its lanterns; and the ribbon of each home that has one. */
  private lanternAt = new Map<number, PierTile>();
  private shineAt = new Map<number, [number, number][]>();
  private ribbons = new Map<number, Ribbon>();
  /** With a plot selected, show only it: other plots' ownership tints are hidden (many plots crowd the view). */
  focusSelected = true;
  /** Plot whose house stands on this tile, or -1. */
  private houseAt: Int32Array;
  /** Skyscraper column on this tile: building index and its height in floors. */
  private towerAt: Int32Array;
  private towerFloors: Int16Array;
  /** Colours of each building at the current daylight, by plot id. */
  private cottageColors: (CottagePalette | null)[] = [];
  private houseColors: ({ wl: string; wr: string; roof: string; roofDark: string; win: string; post: string; trim: string } | null)[] = [];
  /** Which side the map is seen from, in 90° steps. Plots and addresses never change. */
  private rot: Rotation = 0;
  /** View tile index → world tile index, and back, for the current rotation. */
  private vmap: Int32Array;
  private wmap: Int32Array;
  /** The running turn animation: the last frame of the old view and the direction. */
  private turning: { from: HTMLCanvasElement; dir: 1 | -1; start: number } | null = null;
  private frame: HTMLCanvasElement | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private world: World,
    private labels: { tower: string },
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not available");
    this.ctx = ctx;
    this.ground = document.createElement("canvas");
    this.gctx = this.ground.getContext("2d")!;
    const n = tileCount(world.size);
    this.kinds = Array.from(world.kind, (k) => KINDS[k]);
    // Expo Park and Expo Hills are drawn as a whole over the sea they stand in
    world.expo?.forEach((e, t) => (this.kinds[t] = KINDS[e.sea]));
    this.elev = new Float32Array(n);
    this.isle = new SignalScene(world);
    for (let i = 0; i < n; i++) this.elev[i] = this.elevationOf(i);
    this.expoPlots = world.plots.filter((p) => p.ground);
    this.buildings = buildingsFor(world).slice();
    // the Second Light Tower is drawn on its own, over the map, like the First Light Tower
    this.second = landmarkFor(world, SECOND_TOWER.plotId) ? world.plots[SECOND_TOWER.plotId] : null;
    if (this.second) this.buildings[SECOND_TOWER.plotId] = null;
    ({ toWorld: this.vmap, toView: this.wmap } = viewMaps(world.size, 0));
    this.houseAt = new Int32Array(n).fill(-1);
    this.towerAt = new Int32Array(n).fill(-1);
    this.towerFloors = new Int16Array(n);
    for (const p of world.plots) if (p.id >= 0) this.place(p.id);
    this.lanternAt = lanternTiles(world, []);
    this.fogTile = new Uint8Array(n);
    this.buildFog();
    this.refreshDaylight();
  }

  /** Mist over the lands still veiled (fog.ts). */
  private buildFog() {
    const world = this.world;
    const n = world.size * world.size;
    this.fogTile.fill(0);
    this.fog = { puffs: [], label: null };
    for (let i = 0; i < n; i++) if (isFogTile(world, i)) this.fogTile[i] = 1;
    this.layIsle();
    const land = fogLand(world);
    if (land) {
      this.fog.label = { x: land.cx, y: land.cy };
      // a puff of mist every few tiles of the land and its shore
      const r = rngOf(7);
      for (let y = land.y0; y <= land.y1; y += 5)
        for (let x = land.x0; x <= land.x1; x += 5) {
          const jx = Math.min(world.size - 1, Math.max(0, x + Math.floor(r() * 5)));
          const jy = Math.min(world.size - 1, Math.max(0, y + Math.floor(r() * 5)));
          if (!this.fogTile[jy * world.size + jx]) continue;
          // a puff never spills over charted tiles next to the mist (owned sea farms run along it)
          const want = 3.2 + r() * 2.6;
          const room = this.fogRoom(jx, jy, Math.ceil(want) + 2);
          if (room >= 1.5) this.fog.puffs.push({ x: jx, y: jy, r: Math.min(want, room - 0.5), ph: r() * Math.PI * 2 });
        }
    }
  }

  /** Signal Isle on the ground: open sea while its cloud hides it, its own land after that. */
  private layIsle() {
    const { isle, world } = this;
    if (isle.district < 0) return;
    isle.veiled = isFogDistrict(world, isle.district);
    for (const [i, t] of isle.tiles) {
      this.fogTile[i] = isle.veiled ? 1 : 0;
      this.kinds[i] = isle.veiled ? "deep" : t.kind;
      this.elev[i] = isle.veiled ? 0 : t.z;
    }
    for (const [i, k] of isle.coast) this.kinds[i] = isle.veiled ? KINDS[world.kind[i]] : k === 1 ? "shallow" : "ocean";
  }

  /**
   * Re-read which lands are veiled (after setProjectsDone): a land whose city project is done loses its
   * mist and is drawn charted, in its own colours, with its district names; it can be picked.
   */
  refreshFog() {
    const hidden = this.isle.veiled;
    this.buildFog();
    if (hidden && !this.isle.veiled) this.isle.lifting = -1;
    this.refreshDaylight();
  }

  /** Distance in tiles from a fog tile to the nearest charted tile (up to max). */
  private fogRoom(x: number, y: number, max: number): number {
    const n = this.world.size;
    let best = max;
    for (let dy = -max; dy <= max; dy++)
      for (let dx = -max; dx <= max; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= n || Y >= n || this.fogTile[Y * n + X]) continue;
        best = Math.min(best, Math.hypot(dx, dy));
      }
    return best;
  }

  private elevationOf(i: number): number {
    const expo = this.world.expo?.get(i);
    if (expo) return expo.z;
    const k = this.kinds[i];
    const raw = Math.max(0, this.landPlan.get(i)?.height ?? this.world.height[i]);
    // mountains rise steeply above the hills
    const h = raw + (raw > 0.4 ? (raw - 0.4) * 1.6 : 0);
    switch (k) {
      case "deep":
      case "ocean":
      case "shallow":
        return 0;
      case "lake":
      case "river":
        return Math.max(1, Math.round(h * 70) - 2);
      case "bridge":
      case "railbridge": {
        // bridges sit at the height of the banks
        return Math.max(7, Math.round(h * 70) + 4);
      }
      case "pier":
        return 4;
      case "terminal":
        return Math.round(4 + h * 70) + 14;
      case "tower":
      case "plaza":
        return Math.round(4 + h * 70);
      default:
        return Math.round(4 + h * 70);
    }
  }

  /** Land of residents and the island being planned. */
  private landTiles() {
    return [...(this.world.raised?.keys() ?? []), ...this.landPlan.keys()];
  }

  /** Read the ground of these tiles again: islands were raised or a plan changed (src/game/islands). */
  refreshLand(tiles: number[]) {
    this.shore.clear();
    if (!tiles.length) return;
    for (const t of tiles) {
      this.kinds[t] = this.landPlan.get(t)?.kind ?? KINDS[this.world.kind[t]];
      this.elev[t] = this.elevationOf(t);
      this.houseAt[t] = this.towerAt[t] = -1;
    }
    for (const p of this.world.plots) if (p.island !== undefined) this.buildings[p.id] ??= null;
    this.ownedCache = null;
    this.seaGrid = null;
    this.stale = true;
    this.setBuilt(this.lastBuilt);
  }

  /** Show land that is only planned: ground by tile. An empty map shows the world as it is. */
  setLandPlan(plan: Map<number, { kind: Kind; height: number }>) {
    const tiles = [...this.landPlan.keys(), ...plan.keys()];
    this.landPlan = plan;
    this.refreshLand(tiles);
  }

  /** Tiles where an island is being raised: paid in full and at work, or still collecting. */
  setLandWorks(works: Map<number, boolean>) {
    const same = works.size === this.landWorks.size && [...works].every(([t, v]) => this.landWorks.get(t) === v);
    this.landWorks = works;
    if (same) return;
    this.groundKey = "";
  }

  setWinter(on: boolean) {
    if (this.winter === on) return;
    this.winter = on;
    this.refreshDaylight();
  }

  /** Sitting on the bench of a pier: my avatar is there, it is evening, and the camera looks back at the shore. */
  sit(district: string | null, home: Plot | null = null) {
    this.sitting = district ? pierBench(district) : null;
    this.follow = false;
    this.refreshDaylight();
    this.groundKey = "";
    if (!this.sitting) return;
    const a = this.atPoint(this.sitting.x, this.sitting.y);
    const b = home ? this.at(home.anchor.x, home.anchor.y) : a;
    const far = Math.max(Math.abs(a.px - b.px) / (this.width * 0.56), Math.abs(a.py - b.py) / (this.height * 0.42));
    const scale = clamp(far > 0 ? 1 / far : 2.4, 0.9, 2.4);
    // a home too far to share the screen: stay with the lanterns
    const near = far * scale <= 1.02;
    this.camera = near ? { cx: (a.px + b.px) / 2 + (this.width < 768 ? 26 / scale : 0), cy: (a.py + b.py) / 2 + 20 / scale, scale } : { cx: a.px, cy: a.py - 60 / 2, scale: 2 };
  }

  /** Where on the edge of the screen a plot lies, when the map is zoomed in and the plot is out of sight. */
  wayTo(plot: Plot): { x: number; y: number; deg: number } | null {
    const s = this.camera.scale;
    if (s <= PLACE_SCALE || this.turning) return null;
    const { px, py } = this.at(plot.anchor.x, plot.anchor.y);
    const dx = (px - this.camera.cx) * s;
    const dy = (py - this.camera.cy) * s;
    if (Math.abs(dx) < this.width / 2 - 8 && Math.abs(dy) < this.height / 2 - 8) return null;
    // room for the place line above, the map buttons on the right and the cards below
    const left = 44;
    const right = this.width - 84;
    const top = 150;
    const bottom = this.height - (this.width < 768 ? 270 : 90);
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const k = Math.min((right - left) / 2 / Math.max(1, Math.abs(dx)), Math.max(40, bottom - top) / 2 / Math.max(1, Math.abs(dy)));
    return { x: cx + dx * k, y: cy + dy * k, deg: (Math.atan2(dy, dx) * 180) / Math.PI };
  }

  refreshDaylight(date = new Date()) {
    this.daylightAt = Date.now();
    this.day = this.sitting ? 0 : daylight(date);
    this.sky = spaceColor(this.day);
    const w = this.world;
    const n = w.size * w.size;
    const all = tileCount(w.size);
    // the open sea of the ring is one colour; only islands that residents raised there have their own
    const sea = baseColor("deep", "temperate");
    this.top = new Array<string>(all).fill(shade(sea, this.day));
    this.left = new Array<string>(all).fill(shade(sea, this.day, 0.74));
    this.right = new Array<string>(all).fill(shade(sea, this.day, 0.6));
    this.tree = [];
    const lagoon = new Set([1, ...w.expansions.filter((e) => e.lagoon).map((e) => e.zone)]);
    const paint = (i: number) => {
      const k = this.kinds[i];
      const own = this.isle.colours(i, k, this.day);
      if (own) {
        [this.top[i], this.left[i], this.right[i]] = own;
        return;
      }
      const d = w.district[i];
      const biome = d >= 0 ? w.districts[d].biome : "temperate";
      // every district has its own slight tint so neighbours of one climate stay distinct
      const tint = d >= 0 && !WATER.includes(k) ? 0.92 + ((d * 37) % 13) / 100 : 1;
      let c = lagoon.has(w.zone[i]) && (k === "shallow" || k === "ocean") ? (k === "shallow" ? LAGOON : ([40, 150, 190] as RGB)) : baseColor(k, biome);
      // wild lands: open lowland in patches of fields and meadows
      if (k === "land" && (biome === "palms" || biome === "incognita")) c = fieldColor(i, w.size, w.height[i]) ?? c;
      if (this.winter && !WATER.includes(k)) c = snowed(c, snowShare(k, biome, i));
      // Terra Incognita: the land shows through a pale mist
      if (this.fogTile?.[i] && biome !== "signal") c = mist(c, k === "shallow" ? 0.45 : 0.62);
      this.top[i] = shade(c, this.day, tint);
      this.left[i] = shade(c, this.day, tint * 0.74);
      this.right[i] = shade(c, this.day, tint * 0.6);
      if (k === "forest") this.tree[i] = shade(this.fogTile?.[i] ? mist(treeColor(biome), 0.62) : this.winter ? snowed(treeColor(biome), 0.18) : treeColor(biome), this.day);
    };
    for (let i = 0; i < n; i++) paint(i);
    for (const t of [...this.landTiles(), ...this.isle.tiles.keys(), ...this.isle.coast.keys()]) if (inRing(w.size, t)) paint(t);
    const night = this.day < 0.5;
    this.houseColors = this.buildings.map((b) => {
      if (!b) return null;
      const st = b.style;
      const win: RGB = night ? st.window : [60, 80, 104];
      return {
        wl: shade(b.wall, this.day, 0.92),
        wr: shade(b.wall, this.day, 0.72),
        roof: shade(this.winter ? snowed(b.roofColor, 0.65) : b.roofColor, this.day, 1),
        roofDark: shade(this.winter ? snowed(b.roofColor, 0.5) : b.roofColor, this.day, 0.78),
        win: night ? `rgb(${win.join(",")})` : shade(win, this.day, 1),
        post: shade([90, 70, 54], this.day),
        trim: shade([212, 172, 76], this.day, 1.05),
      };
    });
    this.cottageColors = this.buildings.map((b) => (b?.cottage ? cottagePalette(b.cottage, this.day, this.winter) : null));
    this.groundKey = "";
  }

  /** Put a plot's building on its tiles (or clear them). */
  private place(id: number) {
    const p = this.world.plots[id];
    for (const tile of p.tiles) {
      if (this.towerAt[tile] === id) this.towerAt[tile] = -1;
      if (this.houseAt[tile] === id) this.houseAt[tile] = -1;
    }
    const b = this.buildings[id];
    if (!b) return;
    const t = b.tower;
    if (t)
      t.tiles.forEach((tile, k) => {
        this.towerAt[tile] = id;
        this.towerFloors[tile] = t.heights[k];
      });
    else this.houseAt[tileAt(this.world.size, p.anchor.x, p.anchor.y)] = id;
  }

  /** View tile (x, y) of plot `pid` that its house or tower stands on, or the yard just in front of a house. */
  private yard(pid: number, x: number, y: number): boolean {
    if (!this.showBuildings || !this.buildings[pid]) return false;
    const n = this.world.size;
    const i = this.worldAt(x, y);
    if (i < 0) return false;
    if (this.towerAt[i] === pid) return true;
    const a = this.world.plots[pid].anchor;
    const home = tileAt(n, a.x, a.y);
    if (this.houseAt[home] !== pid) return false;
    const { x: ax, y: ay } = this.viewOf(home);
    return x - ax >= 0 && x - ax <= 1 && y - ay >= 0 && y - ay <= 1;
  }

  /** What residents built, from the server. Plots not listed show their starter building again. */
  setBuilt(built: Map<number, Built>, now = Date.now() / 1000) {
    const key = [
      ...[...built].map(([id, b]) => `${id}${b.kind[0]}${b.level}.${b.design}.${b.grade ?? 0}${b.readyAt <= now ? "" : "~"}`),
      ...[...this.nftLooks].map(([id, b]) => `${id}n${b.wall}${b.roofColor}`),
    ].join();
    // the same houses again (loaded every minute): nothing to paint
    if (key === this.builtKey && !this.stale) {
      this.lastBuilt = built;
      return;
    }
    this.stale = false;
    const start = buildingsFor(this.world);
    const ids = new Set([...this.builtIds, ...built.keys(), ...this.nftLooks.keys()]);
    for (const id of ids) {
      const p = this.world.plots[id];
      if (!p?.tiles.length) continue;
      const b = built.get(id);
      const nft = this.nftLooks.get(id);
      this.buildings[id] = this.second?.id === id ? null : b && (b.kind !== "empty" || !nft) ? builtBuilding(this.world, p, b, now) : nft ?? (b ? builtBuilding(this.world, p, b, now) : start[id] ?? null);
      this.place(id);
    }
    this.builtIds = new Set([...built.keys(), ...this.nftLooks.keys()]);
    this.lastBuilt = built;
    this.builtKey = key;
    this.refreshDaylight();
  }

  /** NFT buildings by plot id (see nftBuilding). Plots that lose theirs show what was there before. */
  setNft(looks: Map<number, Building>) {
    const gone = [...this.nftLooks.keys()].filter((id) => !looks.has(id));
    const key = JSON.stringify([...looks]);
    this.nftLooks = looks;
    if (key === this.nftKey) return;
    this.nftKey = key;
    for (const id of gone) this.builtIds.add(id);
    this.stale = true;
    this.setBuilt(this.lastBuilt);
  }

  get buildingsVisible() {
    return this.showBuildings;
  }

  /** Farms from the server: plot id to crop and times. The ground redraws only when a stage changes. */
  setFields(fields: Map<number, MapField>, wiltHours: number, now = Date.now() / 1000) {
    const next = new Map<number, { f: MapField; s: { grow: number; stage: FieldStage } }>();
    const key: string[] = [];
    for (const [id, f] of fields) {
      const st = fieldStage(f, now, wiltHours);
      next.set(id, { f, s: st });
      key.push(`${id}:${f.crop}:${st.stage}:${Math.round(st.grow * 8)}`);
    }
    this.fields = next;
    const k = key.join(",");
    if (k !== this.fieldsKey) {
      this.fieldsKey = k;
      this.groundKey = "";
    }
  }

  /** Piers from the server, with the deck tiles each one covers (src/game/build/piers.ts pierTiles). */
  setPiers(piers: { tiles: { tile: number; head: boolean }[]; level: number; pub: boolean; building: boolean }[]) {
    const next = new Map<number, { level: number; head: boolean; pub: boolean; building: boolean; boat: boolean }>();
    for (const p of piers) {
      let first = true;
      for (const t of p.tiles) {
        next.set(t.tile, { level: p.level, head: t.head, pub: p.pub, building: p.building, boat: t.head && first && !p.building });
        if (t.head) first = false;
      }
    }
    const key = [...next].map(([t, v]) => `${t}:${v.level}${v.pub ? "p" : ""}${v.building ? "b" : ""}`).join(",");
    this.pierAt = next;
    if (key !== this.piersKey) {
      this.piersKey = key;
      this.groundKey = "";
    }
  }

  /** Lanterns of the pier and the ribbons of all homes, from the server. */
  setLanterns(homes: Lantern[], ribbons: Map<number, Ribbon>, founders: ReadonlyMap<number, FounderMark> = new Map()) {
    this.founders = founders;
    this.lanternAt = lanternTiles(this.world, homes, (id) => !!this.owned.get(id));
    this.shineAt = lanternShine(this.world, this.lanternAt);
    this.ribbons = ribbons;
    // the same lanterns again (loaded every minute): the painted ground stays
    const key = JSON.stringify([homes, [...ribbons], [...founders], homes.map((h) => !!this.owned.get(h.plotId))]);
    if (key === this.lanternsKey) return;
    this.lanternsKey = key;
    this.groundKey = "";
  }

  setWall(wall: { taken: Set<number>; label: string } | null) {
    this.wall = wall;
    this.groundKey = "";
  }

  setBuildingsVisible(on: boolean) {
    this.showBuildings = on;
    this.groundKey = "";
  }

  get isNight() {
    return this.day < 0.5;
  }

  /**
   * The map page opens again with a new canvas: the painted ground and the camera stay, so the map is there at once.
   * What was picked before is let go.
   */
  adopt(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not available");
    this.canvas = canvas;
    this.ctx = ctx;
    this.frame = null;
    this.turning = null;
    this.player = null;
    this.hoverPlot = null;
    this.selectedPlot = null;
    this.selectedCivic = null;
    this.selectedStele = null;
    this.selectedMonument = null;
    this.selectedThing = null;
    this.towerSelected = false;
    this.secondSelected = false;
    this.focusSelected = true;
    this.trip = null;
    this.follow = false;
    if (Date.now() - this.daylightAt > 5 * 60 * 1000) this.refreshDaylight();
  }

  resize(width: number, height: number, dpr: number) {
    const same = this.width === width && this.height === height && this.dpr === dpr;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    if (same) return;
    this.ground.width = this.canvas.width;
    this.ground.height = this.canvas.height;
    this.groundKey = "";
  }

  fit() {
    const s = this.world.size;
    // fit the land, not the whole ocean square; on a narrow phone screen crop the sides a little
    const worldW = s * TW * (this.width < this.height ? 0.55 : 0.78);
    const worldH = s * TH * 0.82;
    const scale = Math.min(this.width / worldW, this.height / worldH);
    const c = s / 2;
    this.camera = { cx: isoX(c, c), cy: isoY(c, c) - 30, scale: clamp(scale, MIN_SCALE, MAX_SCALE) };
  }

  focusTile(x: number, y: number, scale = 1.4) {
    const { px, py } = this.at(x, y);
    this.camera = { cx: px, cy: py, scale: clamp(scale, MIN_SCALE, MAX_SCALE) };
  }

  /** Show a whole plot, lifted, with everything that stands on it, inside the canvas. */
  focusPlot(plot: Plot, maxScale = 3) {
    const n = this.world.size;
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const t of plot.tiles) {
      const { px, py } = this.at(tileX(n, t), tileY(n, t));
      x0 = Math.min(x0, px - TW / 2);
      x1 = Math.max(x1, px + TW / 2);
      y0 = Math.min(y0, py - TH / 2);
      y1 = Math.max(y1, py + TH / 2);
    }
    const b = this.buildings[plot.id];
    const floors = b?.tower ? Math.max(...b.tower.heights) : 0;
    y0 -= LIFT_PX + (floors ? floors * TOWER_FLOOR_PX + (b?.tower?.signature ? 50 : 24) : 28);
    const scale = Math.min(this.width / (x1 - x0 + 16), this.height / (y1 - y0 + 8), maxScale);
    this.camera = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, scale: clamp(scale, MIN_SCALE, MAX_SCALE) };
  }

  /** Centre on the First Light Tower, a little above it so the whole tower shows from any side. */
  focusTower(scale = 0.6) {
    const c = this.world.center;
    const { px, py } = this.at(c, c);
    this.camera = { cx: px, cy: py - 8 * TH, scale: clamp(scale, MIN_SCALE, MAX_SCALE) };
  }

  /** Show the whole Second Light Tower, from its foot to the beacon. */
  focusSecond() {
    if (!this.second) return;
    const { px, py } = this.at(this.second.anchor.x, this.second.anchor.y);
    const scale = clamp((this.height * 0.8) / (SECOND_HEIGHT + 120), MIN_SCALE, MAX_SCALE);
    this.camera = { cx: px, cy: py - (SECOND_HEIGHT + 60) / 2, scale };
  }

  /** Screen position (at scale 1) of the centre of world tile (x, y), standing on its ground. */
  private at(x: number, y: number) {
    const n = this.world.size;
    const [vx, vy] = toViewPoint(x + 0.5, y + 0.5, n, this.rot);
    return { px: isoX(vx, vy), py: isoY(vx, vy) - (this.elev[tileAt(n, x, y)] ?? 0) };
  }

  /** Screen position (at scale 1) of a point of the world plane in tile units, e.g. a drop between two tiles. */
  private atPoint(fx: number, fy: number) {
    const n = this.world.size;
    const [vx, vy] = toViewPoint(fx + 0.5, fy + 0.5, n, this.rot);
    return { px: isoX(vx, vy), py: isoY(vx, vy) - (this.elev[tileAt(n, Math.round(fx), Math.round(fy))] ?? 0) };
  }

  /** The same at sea level: Expo Park and Expo Hills reckon the heights of what they draw from there. */
  private seaPoint(fx: number, fy: number) {
    const [vx, vy] = toViewPoint(fx + 0.5, fy + 0.5, this.world.size, this.rot);
    return { px: isoX(vx, vy), py: isoY(vx, vy) };
  }

  /** Where a car stands: on the ground, or up on the road of the finished Bridge while it crosses the strait. */
  private carPoint(fx: number, fy: number) {
    const b = this.bridge;
    if (b && b.pct >= 1 && Math.abs(fy - b.from.y) < 0.6 && fx >= b.to.x && fx <= b.from.x) {
      const { px, py } = this.seaPoint(fx, fy);
      return { px, py: py - roadAt((b.from.x - fx) / (b.from.x - b.to.x), [this.elevAt(b.from), this.elevAt(b.to)]) };
    }
    const s = this.isleBridge;
    if (s && s.pct >= 1 && Math.abs(fy - s.from.y) < 0.6 && fx >= s.to.x && fx <= s.from.x) {
      const { px, py } = this.seaPoint(fx, fy);
      return { px, py: py - stoneRoadAt((s.from.x - fx) / (s.from.x - s.to.x), [this.elevAt(s.from), this.elevAt(s.to)]) };
    }
    return this.atPoint(fx, fy);
  }

  /** Centre the camera on a point of the world (tile units). */
  focusPoint(x: number, y: number, scale = this.camera.scale) {
    const { px, py } = this.atPoint(x, y);
    this.camera = { cx: px, cy: py, scale: clamp(scale, MIN_SCALE, MAX_SCALE) };
  }

  /** View tile of a world tile. */
  private viewTile(x: number, y: number) {
    return this.viewOf(tileAt(this.world.size, x, y));
  }

  /** Where a world tile (by number) is drawn, in view tiles. */
  private viewOf(t: number) {
    const n = this.world.size;
    const v = this.wmap[t];
    return { x: tileX(n, v), y: tileY(n, v) };
  }

  /** The world tile drawn at a view tile, or -1 beyond the ring. */
  private worldAt(x: number, y: number): number {
    const v = tileAt(this.world.size, x, y);
    return v < 0 ? -1 : this.vmap[v];
  }

  get rotation(): Rotation {
    return this.rot;
  }

  get isTurning() {
    return this.turning !== null;
  }

  /**
   * Turn the map 90° around the point in the middle of the screen; +1 clockwise.
   * The turn is animated; the plots, districts and addresses stay where they are.
   */
  rotate(dir: 1 | -1) {
    if (this.width === 0) return;
    const n = this.world.size;
    // keep the same spot of land in the middle of the screen
    let e = 0;
    let t = this.worldToTile(this.camera.cx, this.camera.cy);
    for (let k = 0; k < 2; k++) {
      e = this.elev[this.worldAt(Math.floor(t.x), Math.floor(t.y))] ?? 0;
      t = this.worldToTile(this.camera.cx, this.camera.cy + e);
    }
    const [nx, ny] = toViewPoint(t.x, t.y, n, dir > 0 ? 1 : 3);
    // the last frame of the old view slides into the new one
    const from = document.createElement("canvas");
    from.width = this.canvas.width;
    from.height = this.canvas.height;
    from.getContext("2d")!.drawImage(this.turning ? this.frameOrCanvas() : this.canvas, 0, 0);
    this.rot = turn(this.rot, dir);
    ({ toWorld: this.vmap, toView: this.wmap } = viewMaps(n, this.rot));
    this.camera.cx = isoX(nx, ny);
    this.camera.cy = isoY(nx, ny) - e;
    this.groundKey = "";
    this.hoverPlot = null;
    // the clock starts on the first frame of the new view, which can take a moment to draw
    this.turning = { from, dir, start: -1 };
  }

  private frameOrCanvas() {
    return this.frame ?? this.canvas;
  }

  pan(dx: number, dy: number) {
    this.follow = false;
    this.camera.cx -= dx / this.camera.scale;
    this.camera.cy -= dy / this.camera.scale;
  }

  zoomAt(factor: number, sx: number, sy: number) {
    const before = this.screenToWorld(sx, sy);
    this.camera.scale = clamp(this.camera.scale * factor, MIN_SCALE, MAX_SCALE);
    const after = this.screenToWorld(sx, sy);
    this.camera.cx += before.wx - after.wx;
    this.camera.cy += before.wy - after.wy;
  }

  screenToWorld(sx: number, sy: number) {
    return { wx: (sx - this.width / 2) / this.camera.scale + this.camera.cx, wy: (sy - this.height / 2) / this.camera.scale + this.camera.cy };
  }

  private worldToTile(wx: number, wy: number) {
    const a = wx / (TW / 2);
    const b = wy / (TH / 2);
    return { x: (a + b) / 2, y: (b - a) / 2 };
  }

  /**
   * Where the map is looking, for the line "district › street": the chosen plot, else the plot nearest to the middle
   * of the screen (or to the height sy, when a card covers a part of the map). Null while the whole land is in view, over open water and under the mist.
   */
  placeHere(sy = this.height / 2): Plot | { pier: string } | { park: true } | { hills: true } | null {
    this.placeY = sy;
    if (this.camera.scale <= PLACE_SCALE || this.turning) return null;
    const w = this.world;
    const n = w.size;
    if (this.selectedPlot !== null && w.plots[this.selectedPlot]?.district >= 0) return w.plots[this.selectedPlot];
    const { wx, wy } = this.screenToWorld(this.width / 2, sy);
    // from the highest ground down: the first tile that reaches up to the line of sight is the one seen there, its cliff included
    let i = 0;
    for (let e = 16 * TH; e >= 0; e -= 2) {
      const t = this.worldToTile(wx, wy + e);
      i = this.worldAt(Math.floor(t.x), Math.floor(t.y));
      if (i >= 0 && this.elev[i] >= e) break;
    }
    if (i < 0) return null;
    const cx = tileX(n, i);
    const cy = tileY(n, i);
    if (inPark(cx, cy)) return { park: true };
    if (inHills(cx, cy) || this.onHills(wx, wy)) return { hills: true };
    let best: Plot | null = null;
    let near = Infinity;
    for (let y = Math.max(0, cy - PLACE_REACH); y <= Math.min(n - 1, cy + PLACE_REACH); y++) {
      for (let x = Math.max(0, cx - PLACE_REACH); x <= Math.min(n - 1, cx + PLACE_REACH); x++) {
        const d = (x - cx) ** 2 + (y - cy) ** 2;
        const j = y * n + x;
        const p = d < near && !this.fogTile[j] && w.plotOf[j] >= 0 ? w.plots[w.plotOf[j]] : null;
        if (!p || p.water || p.district < 0) continue;
        near = d;
        best = p;
      }
    }
    // a Lantern Pier may reach out to the shore of the next district: on its deck the pier names the place, not a plot across the water
    let deck: string | null = null;
    for (const [j, p] of this.lanternAt) {
      const d = ((j % n) - cx) ** 2 + (Math.floor(j / n) - cy) ** 2;
      if (d > Math.min(near, 9) || this.fogTile[j]) continue;
      near = d;
      deck = p.district;
    }
    if (deck) return { pier: deck };
    return best;
  }

  pick(sx: number, sy: number): Pick {
    const { wx, wy } = this.screenToWorld(sx, sy);
    const w = this.world;
    const n = w.size;
    const c = w.center;
    if (this.camera.scale >= FIND_SCALE) {
      const near = this.finds.map((f) => ({ f, ...this.at(f.x, f.y) })).map((q) => ({ slot: q.f.slot, d: Math.hypot(wx - q.px, wy - q.py + 6) })).sort((p, q) => p.d - q.d)[0];
      if (near && near.d < Math.max(14, 26 / this.camera.scale)) return { kind: "find", slot: near.slot };
    }
    if (this.caravan) {
      const { px, py } = this.atPoint(this.caravan.x, this.caravan.y);
      const z = Math.max(0.55, Math.min(1.6, this.camera.scale)) / this.camera.scale * 1.7;
      if (Math.abs(wx - px) < 34 * z && wy < py + 14 * z && wy > py - 52 * z) return { kind: "caravan" };
    }
    const who = this.pickResident(wx, wy);
    if (who) return { kind: "resident", handle: who };
    const th = this.pickThing(wx, wy);
    if (th) return { kind: "thing", id: th };
    if (this.bridge && this.bridge.pct >= 1) {
      const { from, to } = this.bridge;
      const sign = this.bridgeSign;
      if (sign && wx > sign.x0 && wx < sign.x1 && wy > sign.y0 && wy < sign.y1) return { kind: "bridge" };
      if (straitBridgeHit((x, y) => this.seaPoint(x, y), from, to, [this.elevAt(from), this.elevAt(to)], this.camera.scale, wx, wy)) return { kind: "bridge" };
    }
    const own = this.pickIsle(wx, wy);
    if (own) return own;
    // the steles are slim and may stand before a building: the nearest to the viewer first
    const steles = STELES.map((b) => ({ b, ...this.atPoint(c + b.dx, c + b.dy) })).sort((p, q) => q.py - p.py);
    const post = this.stelePosts.find((q) => wx > q.x0 && wx < q.x1 && wy > q.y0 && wy < q.y1);
    if (post) return { kind: "stele", id: post.id };
    for (const { b, px, py } of steles) if (steleHit(b, wx, wy, px, py)) return { kind: "stele", id: b.id };
    if (this.wall) {
      const { px, py } = wallSpot((x, y) => this.seaPoint(x, y));
      if (monumentHit(WALL, wx, wy, px, py, WALL_ZOOM)) return { kind: "wall" };
    }
    const plate = this.monumentPosts.find((q) => wx > q.x0 && wx < q.x1 && wy > q.y0 && wy < q.y1);
    if (plate) return { kind: "monument", id: plate.id };
    for (const { m, px, py } of monumentSpots((x, y) => this.seaPoint(x, y)).reverse()) if (monumentHit(m, wx, wy, px, py)) return { kind: "monument", id: m.id };
    if (this.onHills(wx, wy, 190)) for (const { m, px, py } of hillSpots((x, y) => this.seaPoint(x, y)).reverse()) if (monumentHit(m, wx, wy, px, py, m.zoom)) return { kind: "monument", id: m.id };
    const parkMid = this.seaPoint(PARK_MID.x, PARK_MID.y);
    if (this.hills.onWall(wx, wy, parkMid.px, parkMid.py, this.rot)) return { kind: "monument", id: "greatwall" };
    if (this.onHills(wx, wy)) {
      const t = this.hillTile(wx, wy);
      return t >= 0 ? { kind: "plot", plotId: w.plotOf[t] } : { kind: "hills" };
    }
    for (const b of CIVIC) {
      const { px, py } = this.at(c + b.dx, c + b.dy);
      if (civicHit(wx, wy, px, py)) return { kind: "civic", id: b.id };
    }
    const { px: tx, py: ty } = this.at(c, c);
    if (Math.abs(wx - tx) < TW * 1.6 && wy < ty + TH && wy > ty - TOWER_HEIGHT - 60) return { kind: "tower" };
    if (this.second) {
      const { px: sx2, py: sy2 } = this.at(this.second.anchor.x, this.second.anchor.y);
      if (Math.abs(wx - sx2) < TW * 1.2 && wy < sy2 + TH && wy > sy2 - SECOND_HEIGHT - 60) return { kind: "tower", id: "second-light" };
    }
    // Walk from the front tile at sea level backwards; the first tile whose raised top contains the point wins.
    const t0 = this.worldToTile(wx, wy);
    const bx = Math.floor(t0.x);
    const by = Math.floor(t0.y);
    for (let k = -1; k <= 12; k++) {
      for (const [ox, oy] of [[0, 0], [1, 0], [0, 1]]) {
        const vx = bx + k + ox;
        const vy = by + k + oy;
        const i = this.worldAt(vx, vy);
        if (i < 0) continue;
        const t = this.worldToTile(wx, wy + this.elev[i]);
        if (Math.floor(t.x) !== vx || Math.floor(t.y) !== vy) continue;
        const x = tileX(n, i);
        const y = tileY(n, i);
        // the ice and the space beyond it
        if (!onDisk(n, x, y)) return null;
        // the avenue of the park stands for the whole park, the ground beside it for its plot
        if (inPark(x, y) && Math.abs(y - PARK_MID.y) < 1) return { kind: "park" };
        const deck = this.lanternAt.get(i);
        if (deck) return { kind: "lanterns", district: deck.district };
        const plot = w.plotOf[i];
        // uncharted land: no plot cards under the mist
        if (plot >= 0 && !this.fogTile[i]) return { kind: "plot", plotId: plot };
        const kind = this.kinds[i];
        if (kind === "tower" || (kind === "plaza" && Math.hypot(x - c, y - c) < 7)) return { kind: "tower" };
        return { kind: "tile", tile: kind, x, y, district: w.district[i] };
      }
    }
    return null;
  }

  /** Signal Isle, its cloud, its tower and its bridge at a point of the map. */
  private pickIsle(wx: number, wy: number): Pick {
    const b = this.isleBridge, { isle } = this, sign = this.isleSign;
    if (isle.district < 0) return null;
    if (b && sign && wx > sign.x0 && wx < sign.x1 && wy > sign.y0 && wy < sign.y1) return { kind: "bridge", isle: true };
    if (b && b.pct >= 1 && stoneBridgeHit((x, y) => this.seaPoint(x, y), b.from, b.to, [this.elevAt(b.from), this.elevAt(b.to)], this.camera.scale, wx, wy)) return { kind: "bridge", isle: true };
    const foot = this.seaPoint(TOWER_AT.x, TOWER_AT.y);
    const tower = Math.abs(wx - foot.px) < 42 && wy < foot.py - TOWER_AT.z + 10 && wy > foot.py - TOWER_AT.z - SIGNAL_TOWER;
    const at = tileAt(this.world.size, TOWER_AT.x, TOWER_AT.y);
    const cloud = { kind: "tile", tile: "deep", x: TOWER_AT.x, y: TOWER_AT.y, district: isle.district } as const;
    if (tower) return isle.veiled ? cloud : { kind: "plot", plotId: this.world.plotOf[at] };
    // from the highest ground down: what reaches up to the line of sight first is what is seen there
    for (let e = 360; e >= 0; e -= 3) {
      const t = this.worldToTile(wx, wy + e);
      const i = this.worldAt(Math.floor(t.x), Math.floor(t.y));
      if (i < 0) continue;
      if (isle.veiled ? isle.inCloud(i, e) : isle.tiles.has(i) && this.elev[i] >= e) return isle.veiled ? cloud : { kind: "plot", plotId: this.world.plotOf[i] };
      if (!isle.tiles.has(i) && this.elev[i] >= e && e > 0) return null;
    }
    return null;
  }

  draw(time: number) {
    // a window that is just opening has no size yet
    if (!this.canvas.width || !this.canvas.height) return;
    const { ctx, camera } = this;
    const s = camera.scale;
    const world = [this.dpr * s, 0, 0, this.dpr * s, this.dpr * (this.width / 2 - camera.cx * s), this.dpr * (this.height / 2 - camera.cy * s)] as const;
    const key = `${camera.cx}|${camera.cy}|${s}|${this.width}|${this.height}|${this.dpr}|${this.day}|${this.showBuildings}|${this.selectedCivic}|${this.selectedStele}|${this.selectedMonument}|${this.winter}|${[...this.busyCivic].join()}`;
    if (this.owned !== this.expoOwned) {
      const now = this.expoPlots.map((p) => this.owned.get(p.id)).join();
      if (now !== this.expoOwners) this.groundKey = "";
      this.expoOwned = this.owned;
      this.expoOwners = now;
    }
    if (key !== this.groundKey) {
      const g = this.gctx;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = this.sky;
      g.fillRect(0, 0, this.ground.width, this.ground.height);
      this.drawStars(g);
      g.setTransform(...world);
      this.drawDisk(g);
      if (s <= OVERVIEW_SCALE) {
        const ov = this.getOverview();
        g.setTransform(...world);
        this.drawRingPlots(g, true);
        g.imageSmoothingEnabled = true;
        g.drawImage(ov, this.overviewOrigin.x, this.overviewOrigin.y, ov.width / OVERVIEW_SCALE, ov.height / OVERVIEW_SCALE);
        this.drawRingPlots(g, false);
        this.drawIslePicture(g);
      } else {
        g.setTransform(...world);
        this.drawTiles(g, this.visibleRange(), s > 0.55);
        this.drawCivicBuildings(g);
      }
      if (s <= 0.55) this.drawSeaGrid(g);
      this.drawExpoPark(world);
      this.drawIceFront(g);
      this.groundKey = key;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.ground, 0, 0);
    ctx.setTransform(...world);
    this.drawFalls(time);
    if (s > 0.55 && this.pierAt.size) this.drawMoored();
    // a plot is open: only that one is marked, not every plot of its owner
    if (!(this.focusSelected && this.selectedPlot !== null))
      this.drawOwned();
    if (this.parkTop) {
      // the towers stand in front of the plots behind them: no border lines across them
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.parkTop, 0, 0);
      ctx.setTransform(...world);
    }
    this.highlight(this.hoverPlot, "rgba(255,255,255,0.28)", null);
    this.liftNow = { id: null, h: 0 };
    if (this.liftSelected && this.selectedPlot !== null && s > 0.3 && !this.parkPlot(this.selectedPlot)) this.drawLifted(time);
    else this.highlight(this.selectedPlot, "rgba(120,240,255,0.5)", "rgba(160,250,255,0.95)");
    const things = s > 0.45 && this.things.length ? this.thingsInView() : null;
    if (things) this.drawThings(time, things.filter((p) => !p.spot));
    this.drawTower(time);
    this.drawFog(time);
    this.drawIsle(time);
    if (this.bridge) this.bridgeSign = this.drawBridge(time, this.bridge, false);
    this.drawFounderPosts();
    this.drawSales();
    this.drawFinds(time);
    if (this.showLabels) this.drawLabels();
    // over the names of the houses around: these are the names people look for
    this.drawStelePosts();
    if (this.fireworks && this.isNight && !this.still && s > 0.1) {
      const { px, py } = this.at(this.world.center, this.world.center);
      drawFireworks(ctx, px, py - TOWER_HEIGHT * 0.8, Math.max(1.2, 1.5 / s), time);
    }
    // my vehicles on the road go over the street names, like the traveller
    if (things) this.drawThings(time, things.filter((p) => p.spot));
    this.drawTraveller(time);
    this.drawAttractions(time);
    this.drawPlaceDot(time);
    if (this.turning) this.drawTurn(time);
    if (this.winter && this.snowfall) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      drawSnowfall(ctx, this.width, this.height, time);
    }
  }

  /**
   * The selected plot lifted above the map like a tile, with what stands on it,
   * while the rest of the map dims a little.
   */
  private drawLifted(time: number) {
    const id = this.selectedPlot!;
    const plot = this.world.plots[id];
    if (!plot) return;
    if (this.lift.id !== id) this.lift = { id, start: time };
    const p = clamp((time - this.lift.start) / LIFT_MS, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);
    const h = LIFT_PX * e;
    this.liftNow = { id, h };
    const { ctx } = this;
    const n = this.world.size;
    const hw = TW / 2;
    const hh = TH / 2;
    // dim the map around it
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(4,8,16,${0.38 * e})`;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();
    const only = new Set(plot.tiles);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const inPlot = (x: number, y: number) => only.has(this.worldAt(x, y));
    // soft shadow on the ground, then the slab's sides
    ctx.fillStyle = `rgba(0,0,0,${0.35 * e})`;
    for (const t of plot.tiles) {
      const { x, y } = this.viewOf(t);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      const px = ((x - y) * TW) / 2;
      const py = ((x + y) * TH) / 2 - this.elev[t] + h * 0.25;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + hw, py + hh);
      ctx.lineTo(px, py + TH);
      ctx.lineTo(px - hw, py + hh);
      ctx.closePath();
      ctx.fill();
    }
    for (const t of plot.tiles) {
      const { x, y } = this.viewOf(t);
      const px = ((x - y) * TW) / 2;
      const py = ((x + y) * TH) / 2 - this.elev[t] - h;
      if (!inPlot(x, y + 1)) {
        ctx.fillStyle = this.left[t];
        ctx.beginPath();
        ctx.moveTo(px - hw, py + hh);
        ctx.lineTo(px, py + TH);
        ctx.lineTo(px, py + TH + h);
        ctx.lineTo(px - hw, py + hh + h);
        ctx.closePath();
        ctx.fill();
      }
      if (!inPlot(x + 1, y)) {
        ctx.fillStyle = this.right[t];
        ctx.beginPath();
        ctx.moveTo(px + hw, py + hh);
        ctx.lineTo(px, py + TH);
        ctx.lineTo(px, py + TH + h);
        ctx.lineTo(px + hw, py + hh + h);
        ctx.closePath();
        ctx.fill();
      }
    }
    // the plot itself, raised, with its house
    ctx.save();
    ctx.translate(0, -h);
    this.drawTiles(ctx, { x0: x0 - 1, x1: x1 + 1, y0: y0 - 1, y1: y1 + 1 }, this.camera.scale > 0.55, only);
    // glowing rim
    const k = 1 / Math.max(this.camera.scale, 0.25);
    ctx.strokeStyle = "rgba(160,250,255,0.95)";
    ctx.lineWidth = 1.6 * k;
    ctx.shadowColor = "rgba(120,240,255,0.9)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (const t of plot.tiles) {
      const { x, y } = this.viewOf(t);
      const px = ((x - y) * TW) / 2;
      const py = ((x + y) * TH) / 2 - this.elev[t];
      if (!inPlot(x + 1, y)) { ctx.moveTo(px + hw, py + hh); ctx.lineTo(px, py + TH); }
      if (!inPlot(x, y + 1)) { ctx.moveTo(px, py + TH); ctx.lineTo(px - hw, py + hh); }
      if (!inPlot(x - 1, y)) { ctx.moveTo(px - hw, py + hh); ctx.lineTo(px, py); }
      if (!inPlot(x, y - 1)) { ctx.moveTo(px, py); ctx.lineTo(px + hw, py + hh); }
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Harbour marks, the route ahead and the resident's drop, on top of everything. */
  private drawTraveller(time: number) {
    const { ctx } = this;
    const s = this.camera.scale;
    const k = 1 / s;
    if (s > 0.35) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const p of this.ports) {
        const { px, py } = this.atPoint(p.x, p.y);
        ctx.fillStyle = "rgba(20,90,160,0.88)";
        ctx.beginPath();
        ctx.arc(px, py - 10 * k, 8 * k, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = `700 ${10 * k}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = "#ffffff";
        ctx.fillText("⚓", px, py - 9.5 * k);
      }
    }
    if (this.caravan) {
      const { px, py } = this.atPoint(this.caravan.x, this.caravan.y);
      drawCaravan(ctx, px, py, s, time, { night: this.isNight, label: this.caravan.label });
    }
    if (this.showResidents && this.workers.length) this.drawWorkers(time);
    if (this.showResidents && this.residents.length) this.drawResidents(time);
    const me = this.player;
    if (this.sitting) {
      const { px, py } = this.atPoint(this.sitting.x, this.sitting.y);
      const top = py - 6.6;
      if (me) drawAvatar(ctx, px, top, s, { style: me.style ?? "drop", hue: me.hue }, time, { size: 0.8, rank: this.myRank });
      return;
    }
    if (!me) return;
    let lift = 0;
    let mode: Mode = "walk";
    if (this.trip) {
      const st = this.trip.at(time);
      me.x = st.pos.x;
      me.y = st.pos.y;
      lift = st.lift;
      mode = st.mode;
      const pts = st.ahead.map((q) => (mode === "car" ? this.carPoint(q.x, q.y) : this.atPoint(q.x, q.y)));
      drawTrail(ctx, pts, s, me.hue, time);
      // face the way of travel on screen; keep the old side on straight up/down stretches
      const here = pts[0];
      const next = here && pts.find((q) => Math.hypot(q.px - here.px, q.py - here.py) > 6 * k);
      if (next && Math.abs(next.px - here.px) > 2 * k) this.facing = next.px > here.px ? 1 : -1;
      if (this.trip.done) this.trip = null;
    }
    const on = this.trip ? { x: me.x, y: me.y, afloat: false } : this.stand(me.x, me.y);
    if (on.afloat) mode = "boat";
    const { px, py } = mode === "car" ? this.carPoint(on.x, on.y) : this.atPoint(on.x, on.y);
    if (this.follow && !this.turning) {
      this.camera.cx += (px - this.camera.cx) * 0.12;
      this.camera.cy += (py - this.camera.cy) * 0.12;
    }
    const av = { style: me.style ?? "drop", hue: me.hue };
    if (isVehicle(mode)) {
      const pitch = Math.max(-0.25, Math.min(0.25, (lift - this.lastLift) * 40));
      this.lastLift = lift;
      drawVehicle(ctx, mode, px, py, s, time, { facing: this.facing, lift, pitch, hue: me.hue, label: me.label }, (x, y, size) =>
        drawAvatar(ctx, x, y, s, av, time, { size, rank: this.myRank }),
      );
      const air = mode === "plane" ? lift * flightHeight(s) : 0;
      if (this.myCompanion) drawCompanion(ctx, px - this.facing * 30 * k, py - air - 18 * k, s, this.myCompanion, time, { label: false });
      return;
    }
    this.lastLift = 0;
    drawAvatar(ctx, px, py, s, av, time, { lift, label: this.titles.mine ? `${me.label} · ${this.titles.mine.title}` : me.label, arms: this.titles.mine?.arms, online: true, rank: this.myRank });
    if (this.myCompanion) drawCompanion(ctx, px, py - lift * 70 / s, s, this.myCompanion, time, { label: s >= 0.9 });
  }

  /** Screen point of a thing right now, lifted with its plot when that plot is raised. */
  /** Where my things are drawn now: on their plots, or in convoy on the road. */
  private thingPoints(now: number) {
    // room for a truck and its label, whatever the zoom (a tile is 16 px or more of road)
    const road = convoys(this.things, now, 88 / this.camera.scale / (TW / 2));
    return this.things.map((t) => {
      const spot = road.get(t.id);
      const at = spot ?? thingAt(t, now);
      const p = this.atPoint(at.x - 0.5, at.y - 0.5);
      const lift = !at.out && this.liftNow.id === t.plotId ? this.liftNow.h : 0;
      return { t, at, spot, px: p.px, py: p.py - lift };
    });
  }

  /** The resident under a world point: a figure is small, so a finger gets some room around it. */
  private pickResident(wx: number, wy: number): string | null {
    const s = this.camera.scale;
    if (!this.showResidents || s < 0.45) return null;
    const near = 22 / s;
    let best: { handle: string; d: number } | null = null;
    for (const r of this.residents) {
      if (!r.handle) continue;
      const on = this.stand(r.fx - 0.5, r.fy - 0.5);
      const p = this.atPoint(on.x, on.y);
      // the middle of the figure (its size on the screen: drawAvatar)
      const d = Math.hypot(wx - p.px, wy - (p.py - (0.82 * Math.max(14, Math.min(26, 12 + 7 * s))) / s));
      if (d < near && (!best || d < best.d)) best = { handle: r.handle, d };
    }
    return best?.handle ?? null;
  }

  /** The thing under a world point (mine first), for taps on the map. */
  private pickThing(wx: number, wy: number): string | null {
    if (!this.pickThings || this.camera.scale <= 0.45 || !this.things.length) return null;
    const now = Date.now() / 1000 + this.thingSkew;
    let best: { id: string; d: number } | null = null;
    for (const { t, spot, px, py } of this.thingPoints(now)) {
      if (!t.mine) continue;
      const u = spot ? roadUnit(this.camera.scale) : thingUnit(this.camera.scale);
      const w = (t.group === "decor" ? 12 : 22) * u;
      if (Math.abs(wx - px) > w || wy > py + 4 * u || wy < py - 26 * u) continue;
      const d = Math.hypot(wx - px, wy - (py - 8 * u));
      if (!best || d < best.d) best = { id: t.id, d };
    }
    return best?.id ?? null;
  }

  /** My things and the neighbours' decor on this part of the map, back to front. */
  private thingsInView() {
    const w = this.width / this.camera.scale;
    const h = this.height / this.camera.scale;
    return this.thingPoints(Date.now() / 1000 + this.thingSkew)
      .filter(({ px, py }) => Math.abs(px - this.camera.cx) < w && Math.abs(py - this.camera.cy) < h)
      .sort((a, b) => a.py - b.py);
  }

  /** Vehicles, boats and decor on their plots; those on a trip on their way, back to front. */
  private drawThings(time: number, list: ReturnType<WorldRenderer["thingsInView"]>) {
    const { ctx } = this;
    const s = this.camera.scale;
    const now = Date.now() / 1000 + this.thingSkew;
    const labels: (() => void)[] = [];
    for (const { t, px, py, at, spot } of list) {
      const moving = at.moving;
      if (spot && t.away) {
        // on a trade route: every kind in one scale, a plane in the air
        const a = this.atPoint(spot.back.x - 0.5, spot.back.y - 0.5);
        const b = this.atPoint(spot.front.x - 0.5, spot.front.y - 0.5);
        const facing = b.px >= a.px ? 1 : -1;
        const unit = roadUnit(s);
        const flying = moving && t.away.mode === "plane";
        if (flying) drawVehicle(ctx, "plane", px, py, s, time, { facing, lift: 1, pitch: 0, hue: this.thingHue, unit }, () => {});
        else drawThing(ctx, t.kind, px, py, s, time, { hue: this.thingHue, facing, moving, unit, ready: t.ready, selected: this.selectedThing === t.id });
        if (moving && this.tripLeft) {
          const { started, ends } = t.away;
          labels.push(() => drawTripLabel(ctx, px, py - (t.kind === "scooter" ? 16 : t.kind === "car" ? 19 : 21) * unit - (flying ? flightHeight(s) : 0), s, this.tripLeft!(ends - now), (now - started) / (ends - started)));
        }
        continue;
      }
      if (moving && t.away && t.group !== "decor") {
        const ahead = thingAt(t, now + 30);
        const q = this.atPoint(ahead.x - 0.5, ahead.y - 0.5);
        const facing = q.px >= px ? 1 : -1;
        drawThing(ctx, t.kind, px, py, s, time, { hue: this.thingHue, facing, moving: true, ready: t.ready, selected: this.selectedThing === t.id });
        continue;
      }
      drawThing(ctx, t.kind, px, py, s, time, {
        hue: t.mine ? this.thingHue : 30,
        color: t.color,
        n: t.n,
        ready: t.mine && t.ready,
        selected: this.selectedThing === t.id,
      });
    }
    // whose golden lighthouse it is, close up
    if (s > 1.2)
      for (const { t, px, py } of list) if (t.n && t.name) labels.push(() => drawFounderPlate(ctx, px, py + 5 / s + 2, t.name!, Math.max(2.6, 9 / s)));
    // the labels last, so no vehicle covers the time of another
    for (const label of labels) label();
  }

  /** NPC workers: small figures in hard hats, only when the map is close enough to see them. */
  private drawWorkers(time: number) {
    const s = this.camera.scale;
    if (s < 0.45) return;
    const { ctx } = this;
    const w = this.width / s;
    const h = this.height / s;
    const k = 1 / s;
    const list = this.workers
      .map((wk) => {
        const at = walkerAt(wk, time);
        const t = tileAt(this.world.size, Math.floor(at.x), Math.floor(at.y));
        return { x: Math.floor(at.x), y: Math.floor(at.y), p: this.atPoint(at.x - 0.5, at.y - 0.5), moving: at.moving, ph: wk.phase, kind: wk.kind, look: wk.look, wet: t >= 0 && isWater(this.world.kind[t]), rowing: !wk.far && at.commuting };
      })
      .filter(({ p, x, y }) => (this.world.expo?.get(tileAt(this.world.size, x, y))?.free ?? true) && Math.abs(p.px - this.camera.cx) < w && Math.abs(p.py - this.camera.cy) < h)
      .sort((a, b) => a.p.py - b.p.py);
    for (const { p, moving, ph, kind, look, wet, rowing } of list) {
      const z = 1.3 * Math.max(0.55, Math.min(1, s)) * k;
      const step = moving ? Math.sin(time / 140 + ph * 20) : 0;
      // on the water: a raft at the workplace, a rowing boat on the way; the legs stand still, the deck rocks
      const deck = wet ? drawRaft(ctx, p.px, p.py, z, time + ph * 9000, rowing) : 0;
      drawWorker(ctx, p.px, p.py + deck, z, kind, wet ? step * 0.25 : step, ph * 97, look);
    }
  }

  /** Where a figure stands: ashore, or afloat in open water. The answer for a tile stays the same until the ground changes. */
  private stand(x: number, y: number) {
    const key = `${Math.round(x)},${Math.round(y)}`;
    let at = this.shore.get(key);
    if (!at) this.shore.set(key, (at = ashore(this.world, Math.round(x), Math.round(y))));
    const moved = at.x !== Math.round(x) || at.y !== Math.round(y);
    return moved ? { x: at.x + (x - Math.round(x)), y: at.y + (y - Math.round(y)), afloat: false } : { x, y, afloat: at.afloat };
  }
  private shore = new Map<string, ReturnType<typeof ashore>>();

  /** Other residents where they stand: names when close enough, quieter when away. */
  private drawResidents(time: number) {
    const s = this.camera.scale;
    const { ctx } = this;
    const w = this.width / s;
    const h = this.height / s;
    const cx = this.camera.cx;
    const cy = this.camera.cy;
    const named = s >= 0.9;
    // far back to front, so nearer figures stand in front
    const list = this.residents
      .map((r) => {
        const at = this.stand(r.fx - 0.5, r.fy - 0.5);
        return { r, p: this.atPoint(at.x, at.y), afloat: at.afloat };
      })
      .filter(({ p }) => Math.abs(p.px - cx) < w && Math.abs(p.py - cy) < h)
      .sort((a, b) => a.p.py - b.p.py);
    for (const { r, p, afloat } of list) {
      if (afloat) {
        drawVehicle(ctx, "boat", p.px, p.py, s, time, { facing: 1, lift: 0, pitch: 0, hue: r.hue, label: named && (r.online || s >= 1.6) ? r.name : undefined, unit: 0.7 * roadUnit(s) }, (x, y, size) =>
          drawAvatar(ctx, x, y, s, { style: r.style, hue: r.hue }, time, { size: size * 0.8, rank: r.rank ?? 0, dim: !r.online }));
        continue;
      }
      const noble = r.handle ? this.titles.byHandle.get(r.handle) : undefined;
      const name = noble ? `${noble.title} ${r.name}` : r.name;
      drawAvatar(ctx, p.px, p.py, s, { style: r.style, hue: r.hue }, time, {
        size: 0.82,
        rank: r.rank ?? 0,
        online: r.online,
        dim: !r.online,
        phase: seed(r.key) * 7,
        label: named && (r.online || s >= 1.6) ? (r.handle ? `${name} @${r.handle}` : name) : undefined,
        arms: noble?.arms,
        tint: nameColor(r.color),
      });
      if (r.companion) drawCompanion(ctx, p.px, p.py, s, r.companion, time, { dim: !r.online, phase: seed(r.key) * 5, label: named && s >= 1.6 });
    }
  }

  /** Blend the old view into the new one while the ground swings round by 90°. */
  private drawTurn(time: number) {
    const tr = this.turning!;
    // the first frame of a new view can be slow (the overview is redrawn), so start the clock after it
    if (tr.start < 0) tr.start = performance.now();
    time = Math.max(time, tr.start);
    const p = clamp((time - tr.start) / TURN_MS, 0, 1);
    if (p >= 1) {
      this.turning = null;
      return;
    }
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const { ctx, canvas } = this;
    if (!this.frame || this.frame.width !== canvas.width || this.frame.height !== canvas.height) {
      this.frame = document.createElement("canvas");
      this.frame.width = canvas.width;
      this.frame.height = canvas.height;
    }
    const f = this.frame.getContext("2d")!;
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, canvas.width, canvas.height);
    f.drawImage(canvas, 0, 0);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const phi = tr.dir * (Math.PI / 2) * e;
    const put = (img: HTMLCanvasElement, angle: number, alpha: number) => {
      const [a, b, c, d] = groundTurnMatrix(angle, TW, TH);
      ctx.setTransform(a, b, c, d, cx - a * cx - c * cy, cy - b * cx - d * cy);
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, 0, 0);
    };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    put(tr.from, phi, 1);
    put(this.frame, phi - tr.dir * (Math.PI / 2), clamp((e - 0.2) / 0.6, 0, 1));
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** Everything the overview shows; daylight in steps of a twentieth. */
  private overviewKey(): string {
    const land = this.landTiles().map((t) => `${t}:${this.kinds[t]}`).join();
    const fog = this.fogTile.reduce((a, x) => a + x, 0);
    return [this.rot, Math.round(this.day * 20), this.day < 0.5, this.winter, this.showBuildings, fog, land, this.builtKey].join("|");
  }

  /** The whole world rendered once at a small scale. */
  private getOverview(): HTMLCanvasElement {
    const kept = WorldRenderer.overviews.get(this.world) ?? new Map<string, HTMLCanvasElement>();
    WorldRenderer.overviews.set(this.world, kept);
    const key = this.overviewKey();
    const n = this.world.size;
    const s = OVERVIEW_SCALE;
    const minX = isoX(0, n);
    const maxX = isoX(n, 0);
    const minY = -90;
    const maxY = isoY(n, n) + TH;
    this.overviewOrigin = { x: minX, y: minY };
    const have = kept.get(key);
    if (have) return have;
    const c = document.createElement("canvas");
    c.width = Math.ceil((maxX - minX) * s);
    c.height = Math.ceil((maxY - minY) * s);
    const g = c.getContext("2d")!;
    // transparent around the island diamond: the misty frontier ring drawn under it stays visible
    g.setTransform(s, 0, 0, s, -minX * s, -minY * s);
    this.drawTiles(g, { x0: 0, x1: n - 1, y0: 0, y1: n - 1 }, false);
    kept.set(key, c);
    if (kept.size > 2) kept.delete(kept.keys().next().value!);
    return c;
  }

  /** Signal Isle on the far view, whose picture of the world ends at the charted square. */
  private drawIslePicture(g: CanvasRenderingContext2D) {
    const { isle } = this;
    if (isle.district < 0 || isle.veiled) return;
    const s = OVERVIEW_SCALE;
    const key = `${this.rot}|${Math.round(this.day * 20)}`;
    if (this.islePicture?.key !== key) {
      const at = [...isle.tiles.keys(), ...isle.coast.keys()].map((t) => this.viewOf(t));
      let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity], [l, q, u, d] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const { x, y } of at) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        l = Math.min(l, isoX(x, y)); q = Math.max(q, isoX(x, y)); u = Math.min(u, isoY(x, y)); d = Math.max(d, isoY(x, y));
      }
      const c = document.createElement("canvas"), X = l - TW, Y = u - 620;
      c.width = Math.ceil((q + TW - X) * s);
      c.height = Math.ceil((d + TH * 2 - Y) * s);
      const o = c.getContext("2d")!;
      o.setTransform(s, 0, 0, s, -X * s, -Y * s);
      this.drawTiles(o, { x0, x1, y0, y1 }, false, new Set([...isle.tiles.keys(), ...isle.coast.keys()]));
      this.islePicture = { key, c, x: X, y: Y };
    }
    const { c, x, y } = this.islePicture;
    g.drawImage(c, x, y, c.width / s, c.height / s);
  }

  /** The bridge to Signal Isle; while the cloud lies over the isle, the cloud with the tip of the tower in it. */
  private drawIsle(time: number) {
    const { isle, ctx } = this;
    if (isle.district < 0) return;
    if (isle.lifting !== null && isle.lifting < 0) isle.lifting = time;
    const sea = (x: number, y: number) => this.seaPoint(x, y);
    const foot = sea(TOWER_AT.x, TOWER_AT.y);
    const base = foot.py - TOWER_AT.z;
    const s = this.camera.scale;
    // the cloud lifts before the eyes of those who are here when the work is done
    const gone = isle.veiled ? 0 : isle.lifting === null || this.still ? 1 : clamp((time - isle.lifting) / 7000, 0, 1);
    if (gone >= 1) isle.lifting = null;
    const b = this.isleBridge;
    const bridge = () => { if (b) this.isleSign = this.drawBridge(time, b, true); };
    if (gone >= 1) bridge();
    else {
      const [behind, before] = isle.cloud(sea, this.rot, this.day);
      const rise = 260 * gone * gone;
      const sway = this.still ? 0 : Math.sin(time / 9000) * 7;
      const lay = (c: typeof behind) => {
        ctx.globalAlpha = 1 - gone;
        ctx.drawImage(c.img, c.x + sway, c.y - rise, c.w, c.h);
        ctx.globalAlpha = 1;
      };
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      // the far end of the bridge runs into the cloud
      const far = b !== null && sea(b.to.x, b.to.y).py < foot.py;
      if (far) bridge();
      lay(behind);
      if (isle.veiled && this.onScreen(foot.px, base - SIGNAL_TOWER / 2, SIGNAL_TOWER / 2 + 60)) drawSignalTower(ctx, foot.px, base, this.day);
      if (!far) bridge();
      lay(before);
      // a few clouds drifting over the bank
            const drift = this.still ? 0 : time, all = isleTiles();
      for (let i = 0; i < 26; i++) {
        const u = (((i * 0.6180339 + drift / (190000 + i * 9000)) % 1) + 1) % 1, v = (i * 0.7548777) % 1;
        const p = all[Math.floor(v * (all.length - 1))];
        const { px, py } = sea(p.x, p.y);
        const r = 110 + (i % 5) * 34, x = px + (u - 0.5) * 420, y = py - 120 - (i % 4) * 26 - rise;
        if (!this.onScreen(x, y, r)) continue;
        ctx.globalAlpha = 0.55 * Math.sin(Math.PI * u) * (1 - gone);
        ctx.drawImage(before.puff, x - r, y - r * 0.6, r * 2, r * 1.2);
      }
      ctx.restore();
    }
    if (this.onScreen(foot.px, base - SIGNAL_TOWER, 60 / s)) drawBeacon(ctx, foot.px, base, s, time, this.isNight, this.still);
  }

  /** The seats of the Commonwealth on the tower plaza, back to front for the current view. */
  private drawCivicBuildings(ctx: CanvasRenderingContext2D) {
    const c = this.world.center;
    const night = this.isNight;
    const spots = CIVIC.map((b) => ({ ...this.at(c + b.dx, c + b.dy), draw: (x: number, y: number) => drawCivic(ctx, b.id, x, y, night, this.selectedCivic === b.id, this.busyCivic.has(b.id)) }));
    for (const s of STELES) spots.push({ ...this.atPoint(c + s.dx, c + s.dy), draw: (x, y) => drawStele(ctx, s.id, x, y, night, this.selectedStele === s.id) });
    spots.sort((p, q) => p.py - q.py).forEach((s) => s.draw(s.px, s.py));
  }

  /** Is this a plot of Expo Park or Expo Hills? */
  private parkPlot(id: number) {
    return !!this.world.plots[id]?.ground;
  }

  /** The tile of Expo Hills seen at this point of the picture, the nearest slope first; -1: its shore. */
  private hillTile(wx: number, wy: number): number {
    for (let e = 120; e >= 0; e -= 2) {
      const t = this.worldToTile(wx, wy + e);
      const i = this.worldAt(Math.floor(t.x), Math.floor(t.y));
      if (i >= 0 && this.elev[i] >= e && this.world.expo?.has(i)) return i;
    }
    return -1;
  }

  /** Fields and houses on the free ground of Expo Park and Expo Hills, and the borders of the plots there with their owners' colours. */
  private expoUse(): ExpoUse {
    const w = this.world, n = w.size, night = this.isNight;
    const spots: ExpoUse["spots"] = [];
    const parts: string[] = [`${Math.round(this.day * 20)}|${this.winter}|${this.showBuildings}`];
    for (const p of this.expoPlots) {
      const field = this.fields.get(p.id);
      const b = this.showBuildings ? this.buildings[p.id] : null;
      const mine = this.owned.get(p.id);
      parts.push(`${p.id}:${mine ?? ""}`);
      if (!field && !b) continue;
      parts.push(field ? `f${field.f.crop}${field.s.stage}${Math.round(field.s.grow * 8)}` : "", b ? `b${b.style.id}${b.floors}${b.wall}${b.cottage?.level ?? 0}` : "");
      const home = tileAt(n, p.anchor.x, p.anchor.y);
      const spot = (t: number, house: boolean, draw: ExpoUse["spots"][number]["draw"]) => spots.push({ dx: tileX(n, t) - PARK_MID.x, dy: tileY(n, t) - PARK_MID.y, z: this.elev[t], house, draw });
      for (const t of p.ground!) {
        const v = this.viewOf(t);
        if (b && t === home) spot(t, true, (ctx, x, y) => {
          this.drawBuilding(ctx, x, y, p.id);
          if (this.winter && b.cottage?.kitchen === undefined) drawFir(ctx, x + 1, y + TH / 2 - 1.6, 9, { lit: true, night, seed: t });
        });
        else if (field && !this.yard(p.id, v.x, v.y)) spot(t, false, (ctx, x, y) => drawFieldTile(ctx, x, y - TH / 2, TW, TH, t, field.f, field.s, false, night, 0));
      }
    }
    const border = (a: number, b: number) => {
      const [p, q] = [w.plotOf[a], w.plotOf[b]].map((id) => (id >= 0 ? this.owned.get(id) : undefined));
      return p && q ? "rgba(150,255,235,0.75)" : p || q ? OWNED_LOOK.mine.edge! : p === undefined && q === undefined ? "rgba(20,24,30,0.45)" : "rgba(255,255,255,0.7)";
    };
    return { key: parts.join(","), spots, border: (x, y, along) => border(tileAt(n, x, y), along ? tileAt(n, x, y - 1) : tileAt(n, x - 1, y)) };
  }

  /** Is this point of the picture on Expo Hills? `reach`: also this far around and above it, for its towers. */
  private onHills(wx: number, wy: number, reach = 0) {
    const { px, py } = this.seaPoint(PARK_MID.x, PARK_MID.y);
    if (!reach) return this.hills.covers(wx, wy, px, py, this.rot);
    const mid = this.seaPoint(HILLS_MID.x, HILLS_MID.y);
    if (Math.abs(wx - mid.px) > 1000 || Math.abs(wy - mid.py) > 800) return false;
    const b = this.hills.box(this.rot);
    return !!b && wx > px + b.x0 && wx < px + b.x1 && wy > py + b.y0 && wy < py + b.y1;
  }

  /** Expo Park and Expo Hills over their water plots, when they are in sight. */
  private drawExpoPark(world: readonly [number, number, number, number, number, number]) {
    const s = this.camera.scale;
    const { px, py } = this.seaPoint(PARK_MID.x, PARK_MID.y);
    const seen = (x0: number, x1: number, y0: number, y1: number) => x1 > this.camera.cx - this.width / 2 / s && x0 < this.camera.cx + this.width / 2 / s && y1 > this.camera.cy - this.height / 2 / s && y0 < this.camera.cy + this.height / 2 / s;
    const half = ((PARK.x1 - PARK.x0 + PARK.y1 - PARK.y0) / 2 + 3) * (TW / 2);
    const park = seen(px - half, px + half, py - half / 2 - 240, py + half / 2);
    const mid = this.seaPoint(HILLS_MID.x, HILLS_MID.y);
    // the size of the island is known only after its data came: until then a box that surely holds it
    const b = seen(mid.px - 900, mid.px + 900, mid.py - 700, mid.py + 500) ? this.hills.box(this.rot) : null;
    const hills = !!b && seen(px + b.x0, px + b.x1, py + b.y0, py + b.y1);
    if (!park && !hills) {
      this.parkTop = null;
      return;
    }
    const top = (this.parkTop ??= document.createElement("canvas"));
    top.width = this.ground.width;
    top.height = this.ground.height;
    const g = top.getContext("2d")!;
    g.setTransform(...world);
    const parts: { y: number; draw: () => void }[] = [];
    const use = this.expoUse();
    const hillsFront = mid.py > py;
    if (park) parts.push({ y: py, draw: () => drawPark(g, (x, y) => this.seaPoint(x, y), { night: this.isNight, winter: this.winter, density: s * this.dpr, detail: s > 0.4, use, bridge: !(hills && hillsFront), wall: this.wall?.taken, selected: this.selectedMonument && !isHill(this.selectedMonument) ? this.selectedMonument : null }) });
    if (hills) parts.push({ y: mid.py, draw: () => this.hills.draw(g, px, py, this.rot, this.isNight, this.selectedMonument, use) });
    parts.sort((p, q) => p.y - q.y).forEach((p) => p.draw());
    // the end of the bridge on the island lies over the ground there
    if (hills && hillsFront) drawCrystalBridge(g, (x, y) => this.seaPoint(x, y), this.isNight);
  }

  /** Islands and sea farms of the ring on the far view, whose picture of the world holds the charted square alone. */
  private drawRingPlots(g: CanvasRenderingContext2D, behind: boolean) {
    const w = this.world;
    const list = w.plots.filter((p) => inRing(w.size, p.tiles[0]) && (p.island !== undefined || this.fields.has(p.id)));
    const seen = list.map((p) => {
      const at = p.tiles.map((t) => this.viewOf(t));
      const xs = at.map((q) => q.x), ys = at.map((q) => q.y);
      return { p, r: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) } };
    });
    for (const { p, r } of seen.filter(({ r }) => (r.x0 < 0 || r.y0 < 0) === behind).sort((q, z) => q.r.x0 + q.r.y0 - z.r.x0 - z.r.y0))
      this.drawTiles(g, r, false, new Set(p.tiles));
  }

  /** Borders of all water plots up to the ice for the far view, where single tiles are too small to carry them. */
  private drawSeaGrid(g: CanvasRenderingContext2D) {
    if (!this.seaGrid || this.seaGrid.rot !== this.rot) {
      const w = this.world;
      const path = new Path2D();
      const from = -RIM_SEA - 1, to = w.size + RIM_SEA;
      const sea = (x: number, y: number) => {
        const p = w.plotOf[this.worldAt(x, y)] ?? -1;
        return p >= 0 && (w.plots[p].water || w.plots[p].ground) ? p : -1;
      };
      // straight runs of border as one line each, first between columns, then between rows
      for (const flip of [false, true])
        for (let a = from; a < to; a++) {
          let start: number | null = null;
          for (let b = from; b <= to; b++) {
            const on = b < to && (flip ? sea(b, a) !== sea(b, a + 1) : sea(a, b) !== sea(a + 1, b));
            if (on && start === null) start = b;
            if (on || start === null) continue;
            const ends = flip ? [[start, a + 1], [b, a + 1]] : [[a + 1, start], [a + 1, b]];
            path.moveTo(isoX(ends[0][0], ends[0][1]), isoY(ends[0][0], ends[0][1]));
            path.lineTo(isoX(ends[1][0], ends[1][1]), isoY(ends[1][0], ends[1][1]));
            start = null;
          }
        }
      this.seaGrid = { rot: this.rot, path };
    }
    g.strokeStyle = "rgba(190,222,255,0.2)";
    g.lineWidth = 0.8 / this.camera.scale;
    g.stroke(this.seaGrid.path);
  }
  private landPlan = new Map<number, { kind: Kind; height: number }>();
  private landWorks = new Map<number, boolean>();
  private seaGrid: { rot: Rotation; path: Path2D } | null = null;

  private visibleRange() {
    // generous margin so tall houses just below the screen still show their tops
    const pad = 14;
    // skyscrapers below the screen can reach high into it
    const front = this.showBuildings ? 40 : pad;
    const pts = [
      this.screenToWorld(0, 0),
      this.screenToWorld(this.width, 0),
      this.screenToWorld(0, this.height),
      this.screenToWorld(this.width, this.height),
    ];
    const tiles = pts.flatMap((p) => [this.worldToTile(p.wx, p.wy), this.worldToTile(p.wx, p.wy + 90)]);
    const n = this.world.size;
    return {
      x0: clamp(Math.floor(Math.min(...tiles.map((t) => t.x))) - pad, -RIM_SEA, n + RIM_SEA - 1),
      x1: clamp(Math.ceil(Math.max(...tiles.map((t) => t.x))) + front, -RIM_SEA, n + RIM_SEA - 1),
      y0: clamp(Math.floor(Math.min(...tiles.map((t) => t.y))) - pad, -RIM_SEA, n + RIM_SEA - 1),
      y1: clamp(Math.ceil(Math.max(...tiles.map((t) => t.y))) + front, -RIM_SEA, n + RIM_SEA - 1),
    };
  }

  private drawTiles(ctx: CanvasRenderingContext2D, r: { x0: number; x1: number; y0: number; y1: number }, detailed: boolean, only?: Set<number>) {
    const { kinds, elev, top, left, right } = this;
    const w = this.world;
    const n = w.size;
    const hw = TW / 2;
    const hh = TH / 2;
    const night = this.isNight;
    // where the sea of the disk turns paler towards the ice, its own colour shows (drawDisk)
    const pale = ((n / 2 + RIM_SEA) * 0.88) ** 2;
    // the tiles around the one being drawn, world numbers; -1 beyond the ring
    const at = (vx: number, vy: number) => this.worldAt(vx, vy);
    const { isle } = this;
    const open0 = isle.district >= 0 && !isle.veiled;
    // the tower of Signal Isle stands over several tiles: it goes up when the last of them is drawn
    const spire = open0 ? this.viewTile(TOWER_AT.x, TOWER_AT.y) : null;
    // x and y below are view tiles; i is the world tile drawn there
    for (let y = r.y0; y <= r.y1; y++) {
      for (let x = r.x0; x <= r.x1; x++) {
        const i = at(x, y);
        if (i < 0 || (only && !only.has(i))) continue;
        const pid = w.plotOf[i];
        const field = pid >= 0 && !w.plots[pid].ground ? this.fields.get(pid) : undefined;
        // open sea of the ring and near the ice: already painted with the disk
        const open = !only && kinds[i] === "deep" && (inRing(n, i) || (x - n / 2) ** 2 + (y - n / 2) ** 2 > pale);
        if (open && !(detailed ? pid >= 0 : field)) continue;
        const expo = !!w.expo?.has(i);
        const e = expo ? 0 : elev[i];
        const px = ((x - y) * TW) / 2;
        const py = ((x + y) * TH) / 2 - e;
        // side faces down to the front neighbours
        const eL = elev[at(x, y + 1)] ?? 0;
        const eR = elev[at(x + 1, y)] ?? 0;
        if (e > eL) {
          ctx.fillStyle = left[i];
          ctx.beginPath();
          ctx.moveTo(px - hw, py + hh);
          ctx.lineTo(px, py + TH);
          ctx.lineTo(px, py + TH + e - eL);
          ctx.lineTo(px - hw, py + hh + e - eL);
          ctx.closePath();
          ctx.fill();
        }
        if (e > eR) {
          ctx.fillStyle = right[i];
          ctx.beginPath();
          ctx.moveTo(px + hw, py + hh);
          ctx.lineTo(px, py + TH);
          ctx.lineTo(px, py + TH + e - eR);
          ctx.lineTo(px + hw, py + hh + e - eR);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = top[i];
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + hw, py + hh);
        ctx.lineTo(px, py + TH);
        ctx.lineTo(px - hw, py + hh);
        ctx.closePath();
        if (!open) ctx.fill();
        // the land itself with its borders, fields and houses: drawExpoPark
        if (expo) continue;
        if (spire && x === spire.x + 2 && y === spire.y + 2) drawSignalTower(ctx, isoX(spire.x, spire.y), isoY(spire.x, spire.y) + hh - TOWER_AT.z, this.day);

        if (!detailed) {
          // from afar a farm is a patch of its colour
          if (field) {
            ctx.fillStyle = fieldTint(field.f.crop, field.s.stage, w.plots[pid].water);
            ctx.fill();
          }
          continue;
        }
        const shine = night ? this.shineAt.get(i) : undefined;
        if (shine) drawLanternShine(ctx, px, py + hh, TW, TH, shine, this.rot);
        const k = kinds[i];
        // plot borders
        if (pid >= 0) {
          ctx.strokeStyle = w.plots[pid].water || w.plots[pid].ground ? "rgba(255,255,255,0.22)" : "rgba(20,24,30,0.35)";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          if (w.plotOf[at(x + 1, y)] !== pid) {
            ctx.moveTo(px + hw, py + hh);
            ctx.lineTo(px, py + TH);
          }
          if (w.plotOf[at(x, y + 1)] !== pid) {
            ctx.moveTo(px, py + TH);
            ctx.lineTo(px - hw, py + hh);
          }
          if (w.plotOf[at(x - 1, y)] !== pid) {
            ctx.moveTo(px - hw, py + hh);
            ctx.lineTo(px, py);
          }
          if (w.plotOf[at(x, y - 1)] !== pid) {
            ctx.moveTo(px, py);
            ctx.lineTo(px + hw, py + hh);
          }
          ctx.stroke();
        }
        // world tile, for details that depend on where the tile is, not where it is drawn
        const wx = tileX(n, i);
        const wy = tileY(n, i);
        if (open0 && isle.tiles.has(i)) {
          // layers of rock in the cliffs
          ctx.lineWidth = 0.7;
          for (const [drop, side] of [[e - eL, -1], [e - eR, 1]])
            for (let z = 7 + (i % 3); z < drop - 2; z += 7 + ((i + z) % 4)) {
              ctx.strokeStyle = z % 2 ? "rgba(60,44,30,0.28)" : "rgba(255,240,214,0.2)";
              ctx.beginPath();
              ctx.moveTo(px + side * hw, py + hh + z);
              ctx.lineTo(px, py + TH + z);
              ctx.stroke();
            }
          for (const p of isle.plants(i, this.camera.scale > 0.8)) isle.plant(ctx, px, py + hh, p, night);
        } else if (k === "forest") this.drawTree(ctx, px, py + hh, i);
        else if (k === "rail" || k === "railbridge" || k === "station") this.drawRail(ctx, px, py, wx, wy);
        else if (k === "runway") {
          this.drawRunway(ctx, px, py, wx, wy);
          if ((wx * 31 + wy * 17) % 41 === 0) this.drawPlane(ctx, px, py + hh, this.viewAxis(this.axis(wx, wy, ["runway"])), 1.25);
        } else if (k === "apron" && (wx * 7 + wy * 13) % 6 === 0) this.drawPlane(ctx, px, py + hh, (wx + wy) % 2 ? "x" : "y", 1);
        else if ((k === "road" || k === "bridge") && night && (wx + wy) % 3 === 0) {
          ctx.fillStyle = "rgba(255,214,140,0.85)";
          ctx.fillRect(px - 1.3, py + hh - 1.3, 2.6, 2.6);
        } else if (k === "terminal") {
          ctx.fillStyle = night ? "rgba(255,230,160,0.9)" : "rgba(255,255,255,0.7)";
          ctx.fillRect(px - 5, py + hh - 1, 10, 2);
        }
        const work = this.landWorks.get(i);
        if (work !== undefined) this.drawLandWork(ctx, px, py, i, work);
        const pier = this.pierAt.get(i);
        if (pier) this.drawPier(ctx, px, py, pier, night);
        const lamps = this.lanternAt.get(i);
        if (lamps) drawLanternPier(ctx, px, py + hh, TW, TH, lamps, this.rot, this.day, this.winter);
        if (field && !this.yard(pid, x, y)) {
          // a farm covers the plot's free tiles; a house keeps its own tile and a small yard
          drawFieldTile(ctx, px, py, TW, TH, i, field.f, field.s, w.plots[pid].water, night, performance.now());
          continue;
        }
        if (this.showBuildings && this.houseAt[i] >= 0) {
          this.drawBuilding(ctx, px, py + hh, this.houseAt[i]);
          // the garden corner in front of the house
          if (this.winter && this.buildings[this.houseAt[i]]?.cottage?.kitchen === undefined) drawFir(ctx, px + 1, py + TH - 1.6, 9, { lit: true, night, seed: i });
        }
        else if (this.showBuildings && this.towerAt[i] >= 0) this.drawTowerColumn(ctx, px, py, x, y, this.buildings[this.towerAt[i]]!.tower!);
      }
    }
  }

  /** An island at work on one tile: a heap of sand rising between stakes; only stakes while it still collects. */
  private drawLandWork(ctx: CanvasRenderingContext2D, px: number, py: number, i: number, started: boolean) {
    const hw = TW / 2;
    const hh = TH / 2;
    if (started) {
      ctx.fillStyle = shade([222, 200, 150], this.day, 0.8);
      ctx.beginPath();
      ctx.ellipse(px, py + hh, hw * 0.62, hh * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shade([236, 216, 168], this.day);
      ctx.beginPath();
      ctx.ellipse(px - 2, py + hh - 2 - (i % 3), hw * 0.4, hh * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = started ? shade([236, 150, 60], this.day) : "rgba(255,214,140,0.8)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (const [dx, dy] of [[0, 2], [hw - 3, hh], [0, TH - 2], [3 - hw, hh]]) {
      ctx.moveTo(px + dx, py + dy);
      ctx.lineTo(px + dx, py + dy - 6);
    }
    ctx.stroke();
  }

  /** A wooden deck on posts over one water tile; a harbour's head is wider, with a boat moored at the first one. */
  private drawPier(ctx: CanvasRenderingContext2D, px: number, py: number, p: { level: number; head: boolean; pub: boolean; building: boolean }, night: boolean) {
    const hw = TW / 2;
    const hh = TH / 2;
    const k = p.level >= 3 && p.head ? 0.92 : p.level >= 2 ? 0.7 : 0.55;
    const lift = 3;
    const cy = py + hh - lift;
    const dx = hw * k;
    const dy = hh * k;
    // posts
    ctx.fillStyle = "rgba(60,40,24,0.9)";
    for (const [ox, oy] of [[-dx, 0], [dx, 0], [0, dy], [0, -dy]] as const) ctx.fillRect(px + ox * 0.8 - 0.7, cy + oy * 0.8, 1.4, lift + 2);
    // deck
    ctx.fillStyle = p.building ? "rgba(190,160,110,0.55)" : p.level >= 3 ? "#9c7a55" : "#a8845a";
    ctx.beginPath();
    ctx.moveTo(px, cy - dy);
    ctx.lineTo(px + dx, cy);
    ctx.lineTo(px, cy + dy);
    ctx.lineTo(px - dx, cy);
    ctx.closePath();
    ctx.fill();
    // planks
    ctx.strokeStyle = "rgba(70,48,28,0.55)";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (let j = -2; j <= 2; j++) {
      const f = j / 3;
      ctx.moveTo(px - dx / 2 + (dx / 2) * f, cy - dy / 2 - (dy / 2) * f);
      ctx.lineTo(px + dx / 2 + (dx / 2) * f, cy + dy / 2 - (dy / 2) * f);
    }
    ctx.stroke();
    if (p.head) {
      // a lamp on the end: amber for a public pier, white for a private one
      ctx.fillStyle = p.pub ? (night ? "rgba(255,200,90,1)" : "rgba(255,190,70,0.95)") : night ? "rgba(230,240,255,0.95)" : "rgba(240,240,240,0.9)";
      ctx.fillRect(px - 0.8, cy - 6, 1.6, 6);
      ctx.beginPath();
      ctx.arc(px, cy - 6.5, night ? 2 : 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Boats moored at the piers, over the ground (they stick out of their tile). */
  private drawMoored() {
    const { ctx } = this;
    const n = this.world.size;
    const mine = this.things.filter((t) => t.group === "boat");
    for (const [tile, p] of this.pierAt) {
      if (!p.boat) continue;
      // the owner's own boats lie here: no stand-in boat
      const wx = tileX(n, tile);
      const wy = tileY(n, tile);
      if (mine.some((t) => Math.abs(t.x - 0.5 - wx) < 2.2 && Math.abs(t.y - 0.5 - wy) < 2.2)) continue;
      const { x, y } = this.viewOf(tile);
      const px = ((x - y) * TW) / 2;
      const py = ((x + y) * TH) / 2;
      const bx = px + (TW / 2) * 0.95;
      const by = py + TH / 2 + 2;
      ctx.fillStyle = "#f4f1ea";
      ctx.beginPath();
      ctx.moveTo(bx - 6, by - 1.5);
      ctx.lineTo(bx + 5, by - 4);
      ctx.lineTo(bx + 7, by - 2);
      ctx.lineTo(bx - 4, by + 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#2a6f9e";
      ctx.fillRect(bx - 1, by - 4.5, 3, 1.8);
      ctx.strokeStyle = "rgba(240,240,240,0.9)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(bx + 0.5, by - 3);
      ctx.lineTo(bx + 0.5, by - 13);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath();
      ctx.moveTo(bx + 0.8, by - 12.5);
      ctx.lineTo(bx + 5, by - 4.5);
      ctx.lineTo(bx + 0.8, by - 4.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  /**
   * One tile-sized column of a skyscraper. Columns of the same tower join without gaps,
   * so the tower follows its plot's shape; outer edges step in to leave a sidewalk.
   * (px, py) is the top corner of the tile.
   */
  private drawTowerColumn(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number, t: Tower) {
    if (t.signature) return this.drawSignatureStrip(ctx, px, py, x, y, t);
    // x, y are view tiles: the neighbours that matter are the ones next to it on screen
    const i = this.worldAt(x, y);
    const id = this.towerAt[i];
    const same = (xx: number, yy: number) => this.towerAt[this.worldAt(xx, yy)] === id;
    const floorsAt = (xx: number, yy: number) => (same(xx, yy) ? this.towerFloors[this.worldAt(xx, yy)] : 0);
    const u0 = same(x - 1, y) ? 0 : TOWER_INSET;
    const u1 = same(x + 1, y) ? 1 : 1 - TOWER_INSET;
    const v0 = same(x, y - 1) ? 0 : TOWER_INSET;
    const v1 = same(x, y + 1) ? 1 : 1 - TOWER_INSET;
    const hw = TW / 2;
    const hh = TH / 2;
    const P = (u: number, v: number, z: number) => ({ x: px + (u - v) * hw, y: py + (u + v) * hh - z });
    const floors = this.towerFloors[i];
    const H = floors * TOWER_FLOOR_PX;
    const night = this.isNight;
    const glass = t.glass;
    const seed = (i * 2654435761) >>> 0;
    const face = (ua: number, va: number, ub: number, vb: number, zFrom: number, k: number) => {
      if (zFrom >= H) return;
      const a0 = P(ua, va, zFrom);
      const b0 = P(ub, vb, zFrom);
      const a1 = P(ua, va, H);
      const b1 = P(ub, vb, H);
      ctx.fillStyle = shade(glass, this.day, k);
      ctx.beginPath();
      ctx.moveTo(a0.x, a0.y);
      ctx.lineTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(a1.x, a1.y);
      ctx.closePath();
      ctx.fill();
      const at = (s: number, z: number) => ({ x: a0.x + (b0.x - a0.x) * s, y: a0.y + (b0.y - a0.y) * s - (z - zFrom) });
      const frame = shade(t.frame, this.day, k);
      const lit = night ? "rgba(255,226,150,0.95)" : shade([238, 246, 255], this.day, k * 0.95);
      switch (t.facade) {
        case "grid": {
          const step = TOWER_FLOOR_PX * 2;
          ctx.fillStyle = lit;
          for (let z = zFrom + step * 0.6, r = 0; z < H - 1; z += step, r++)
            for (let c = 0; c < 3; c++) {
              if (night && ((seed >>> ((r + c) % 24)) & 3) === 0) continue;
              const q = at((c + 0.55) / 3.1, z);
              ctx.fillRect(q.x - 0.9, q.y - 0.9, 1.8, 1.8);
            }
          break;
        }
        case "bands": {
          ctx.strokeStyle = frame;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          for (let z = zFrom + TOWER_FLOOR_PX * 3; z < H; z += TOWER_FLOOR_PX * 3) {
            const q0 = at(0, z);
            const q1 = at(1, z);
            ctx.moveTo(q0.x, q0.y);
            ctx.lineTo(q1.x, q1.y);
          }
          ctx.stroke();
          if (night) {
            ctx.fillStyle = lit;
            for (let z = zFrom + TOWER_FLOOR_PX * 1.5, r = 0; z < H; z += TOWER_FLOOR_PX * 3, r++) {
              if (((seed >>> (r % 28)) & 1) === 0) continue;
              const q = at(((r * 37) % 10) / 12 + 0.05, z);
              ctx.fillRect(q.x - 2, q.y - 0.6, 4, 1.2);
            }
          }
          break;
        }
        case "fins": {
          ctx.strokeStyle = frame;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          for (let c = 1; c < 5; c++) {
            const q0 = at(c / 5, zFrom);
            const q1 = at(c / 5, H);
            ctx.moveTo(q0.x, q0.y);
            ctx.lineTo(q1.x, q1.y);
          }
          ctx.stroke();
          if (night) {
            ctx.fillStyle = lit;
            for (let z = zFrom + 2, r = 0; z < H - 1; z += TOWER_FLOOR_PX * 2, r++) {
              const c = (seed >>> (r % 26)) % 5;
              const q = at((c + 0.5) / 5, z);
              ctx.fillRect(q.x - 0.8, q.y - 0.8, 1.6, 1.6);
            }
          }
          break;
        }
        case "curtain": {
          // a sky reflection sweeping across the glass
          const r0 = at(0.25, zFrom);
          const r1 = at(0.55, zFrom);
          ctx.fillStyle = night ? "rgba(140,200,255,0.10)" : "rgba(255,255,255,0.22)";
          ctx.beginPath();
          ctx.moveTo(r0.x, r0.y);
          ctx.lineTo(r1.x, r1.y);
          ctx.lineTo(r1.x, a1.y + (r1.y - a0.y) - (H - zFrom) * 0.02);
          ctx.lineTo(r0.x, a1.y + (r0.y - a0.y));
          ctx.closePath();
          ctx.fill();
          if (night) {
            ctx.fillStyle = lit;
            for (let z = zFrom + 2, r = 0; z < H - 1; z += TOWER_FLOOR_PX * 1.5, r++) {
              if (((seed >>> (r % 30)) & 3) !== 0) continue;
              const q = at(((r * 53) % 9) / 10 + 0.05, z);
              ctx.fillRect(q.x - 1, q.y - 0.7, 2, 1.4);
            }
          }
          break;
        }
      }
      // sky gardens, one for each building level, lit at night
      for (let g = 1; g <= (t.grade ?? 0); g++) {
        const z = (H * g) / ((t.grade ?? 0) + 1);
        if (z < zFrom + 2) continue;
        const [q0, q1] = [at(0, z), at(1, z)];
        for (const [dy, w, color] of [[0, 2.4, shade([70, 146, 78], this.day, k)], [1.6, 0.8, night ? "rgba(255,220,140,0.95)" : frame]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(q0.x, q0.y + dy);
          ctx.lineTo(q1.x, q1.y + dy);
          ctx.stroke();
        }
      }
    };
    // left face: the south edge, right face: the east edge
    face(u0, v1, u1, v1, floorsAt(x, y + 1) * TOWER_FLOOR_PX, 0.95);
    face(u1, v1, u1, v0, floorsAt(x + 1, y) * TOWER_FLOOR_PX, 0.72);
    // roof
    const c00 = P(u0, v0, H);
    const c10 = P(u1, v0, H);
    const c11 = P(u1, v1, H);
    const c01 = P(u0, v1, H);
    ctx.fillStyle = shade(t.frame, this.day, 0.9);
    ctx.beginPath();
    ctx.moveTo(c00.x, c00.y);
    ctx.lineTo(c10.x, c10.y);
    ctx.lineTo(c11.x, c11.y);
    ctx.lineTo(c01.x, c01.y);
    ctx.closePath();
    ctx.fill();
    if (this.winter) {
      // lights round the edge of the roof
      if (!same(x, y + 1)) drawLights(ctx, [[c01.x, c01.y + 1], [c11.x, c11.y + 1]], night, i);
      if (!same(x + 1, y)) drawLights(ctx, [[c11.x, c11.y + 1], [c10.x, c10.y + 1]], night, i + 2);
    }
    if (i === t.crown) this.drawTowerTop(ctx, P(0.5, 0.5, H), t, (u1 - u0) * hw, (v1 - v0) * hh);
  }

  /**
   * A tower with a shape of its own is one drawing over its whole footprint. Each tile along its two front
   * edges paints the strip of it that no other tile of the tower stands before, so what is behind and in
   * front of the tower on the map keeps its place. (px, py) is the top corner of the tile.
   */
  private drawSignatureStrip(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number, t: Tower) {
    const at = t.tiles.map((i) => this.viewOf(i));
    const x0 = Math.min(...at.map((p) => p.x)), x1 = Math.max(...at.map((p) => p.x));
    const y0 = Math.min(...at.map((p) => p.y)), y1 = Math.max(...at.map((p) => p.y));
    const left = y === y1; // the left half of this tile's strip is free
    const right = x === x1;
    if (!left && !right) return;
    const hw = TW / 2;
    const hh = TH / 2;
    const w = x1 - x0 + 1, d = y1 - y0 + 1;
    const cu = (x0 + x1 + 1) / 2 - x, cv = (y0 + y1 + 1) / 2 - y;
    // roofs, leaves and lights reach a little over the outer edges
    // strips meet on whole screen pixels: no gap and no overlap between them
    const m = ctx.getTransform();
    const snap = (v: number) => (Math.round(m.a * v + m.e) - m.e) / m.a;
    const from = snap(left ? px - hw - (x === x0 ? 10 : 0) : px);
    const to = snap(right ? px + hw + (y === y0 ? 10 : 0) : px);
    const height = Math.max(...t.heights) * TOWER_FLOOR_PX;
    // one level floor for the whole tower: on a slope it stands on a terrace as high as its highest tile
    const i = this.worldAt(x, y);
    const rise = Math.max(...t.tiles.map((j) => this.elev[j])) - this.elev[i];
    const foot = py - rise + (cu + cv) * hh;
    const o = this.viewOf(tileAt(this.world.size, 1, 1));
    const e = this.viewOf(tileAt(this.world.size, 2, 1));
    const s = this.viewOf(tileAt(this.world.size, 1, 2));
    const a = w / 2 - TOWER_INSET, b = d / 2 - TOWER_INSET;
    const [ux, uy, vx, vy] = [e.x - o.x, e.y - o.y, s.x - o.x, s.y - o.y];
    // drawn once at a size close to the screen's, then stamped: moving the map costs no redrawing
    const px1 = Math.abs(m.a);
    const res = Math.min(8, Math.pow(2, Math.ceil(Math.log2(Math.max(0.5, px1)) * 2) / 2));
    const box = { x: (w + d) * hw * 0.5 + 12, up: height + 70, down: ((w + d) / 2) * hh + 6 };
    const key = [t.signature, w, d, height, ux, uy, t.grade ?? 0, this.day, res].join("|");
    let pic = WorldRenderer.signatures.get(key);
    if (pic) WorldRenderer.signatures.delete(key);
    else {
      pic = document.createElement("canvas");
      pic.width = Math.ceil(box.x * 2 * res);
      pic.height = Math.ceil((box.up + box.down) * res);
      const g = pic.getContext("2d")!;
      g.setTransform(res, 0, 0, res, box.x * res, box.up * res);
      drawSignature(g, t.signature!, {
        x: 0, y: 0, a, b, height, night: this.isNight, grade: t.grade,
        tone: (c, k = 1) => shade(c, this.day, k),
        turn: (u, v) => [u * ux + v * vx, u * uy + v * vy],
      });
      // the oldest pictures go once they fill about 50 MB
      let sum = pic.width * pic.height;
      for (const c of WorldRenderer.signatures.values()) sum += c.width * c.height;
      for (const [k, c] of WorldRenderer.signatures) {
        if (sum <= 12e6) break;
        sum -= c.width * c.height;
        WorldRenderer.signatures.delete(k);
      }
    }
    WorldRenderer.signatures.set(key, pic);
    ctx.save();
    ctx.beginPath();
    ctx.rect(from, foot - box.up, to - from, box.up + box.down);
    ctx.clip();
    if (Math.max(...t.tiles.map((j) => this.elev[j])) > Math.min(...t.tiles.map((j) => this.elev[j]))) {
      const quad = (color: string, ...p: [number, number][]) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        p.forEach(([qx, qy], j) => (j ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy)));
        ctx.closePath();
        ctx.fill();
      };
      const cx = px + (cu - cv) * hw;
      quad(this.top[i], [cx - ((w - d) * hw) / 2, foot - ((w + d) * hh) / 2], [cx + ((w + d) * hw) / 2, foot + ((w - d) * hh) / 2], [cx + ((w - d) * hw) / 2, foot + ((w + d) * hh) / 2], [cx - ((w + d) * hw) / 2, foot + ((d - w) * hh) / 2]);
      if (rise > 0 && left) quad(this.left[i], [px - hw, py + hh - rise], [px, py + TH - rise], [px, py + TH], [px - hw, py + hh]);
      if (rise > 0 && right) quad(this.right[i], [px + hw, py + hh - rise], [px, py + TH - rise], [px, py + TH], [px + hw, py + hh]);
    }
    ctx.drawImage(pic, px + (cu - cv) * hw - box.x, foot - box.up, pic.width / res, pic.height / res);
    ctx.restore();
  }

  private drawTowerTop(ctx: CanvasRenderingContext2D, c: { x: number; y: number }, t: Tower, a: number, b: number) {
    const night = this.isNight;
    const frame = shade(t.frame, this.day, 1);
    const glow = (r: number, y: number) => {
      const g = ctx.createRadialGradient(c.x, y, 0, c.x, y, r);
      g.addColorStop(0, night ? "rgba(255,90,80,0.95)" : "rgba(255,120,100,0.8)");
      g.addColorStop(1, "rgba(255,90,80,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    ctx.strokeStyle = frame;
    switch (t.top) {
      case "roofbox":
        ctx.fillStyle = shade(t.frame, this.day, 0.7);
        ctx.fillRect(c.x - a * 0.35, c.y - 6, a * 0.7, 6);
        break;
      case "spire":
        ctx.fillStyle = shade(t.glass, this.day, 1.15);
        ctx.beginPath();
        ctx.moveTo(c.x - a * 0.25, c.y);
        ctx.lineTo(c.x + a * 0.25, c.y);
        ctx.lineTo(c.x, c.y - 46);
        ctx.closePath();
        ctx.fill();
        glow(4, c.y - 46);
        break;
      case "antenna":
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(c.x - 3, c.y);
        ctx.lineTo(c.x - 3, c.y - 30);
        ctx.moveTo(c.x + 3, c.y + 1);
        ctx.lineTo(c.x + 3, c.y - 20);
        ctx.stroke();
        glow(3, c.y - 30);
        break;
      case "crown":
        ctx.fillStyle = shade(t.frame, this.day, 1.05);
        ctx.beginPath();
        ctx.moveTo(c.x - a, c.y);
        ctx.lineTo(c.x, c.y + b);
        ctx.lineTo(c.x, c.y - 24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = shade(t.frame, this.day, 0.75);
        ctx.beginPath();
        ctx.moveTo(c.x + a, c.y);
        ctx.lineTo(c.x, c.y + b);
        ctx.lineTo(c.x, c.y - 24);
        ctx.closePath();
        ctx.fill();
        break;
      case "helipad":
        ctx.fillStyle = shade([70, 74, 86], this.day);
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, a * 0.8, b * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = night ? "rgba(255,230,120,0.95)" : "rgba(255,255,255,0.9)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.font = "bold 6px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("H", c.x, c.y);
        break;
      case "dome":
        ctx.fillStyle = shade(t.glass, this.day, 1.2);
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, a * 0.8, a * 0.7, 0, Math.PI, 0);
        ctx.fill();
        break;
      case "clock": {
        // steam era: a brick clock turret with a copper roof
        ctx.fillStyle = shade(t.glass, this.day, 0.85);
        ctx.fillRect(c.x - a * 0.3, c.y - 14, a * 0.6, 14);
        ctx.fillStyle = night ? "rgba(255,230,160,0.95)" : "rgb(246,240,226)";
        ctx.beginPath();
        ctx.arc(c.x, c.y - 8, Math.max(2, a * 0.2), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgb(40,36,34)";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - 8);
        ctx.lineTo(c.x, c.y - 10.5);
        ctx.moveTo(c.x, c.y - 8);
        ctx.lineTo(c.x + 1.6, c.y - 8);
        ctx.stroke();
        ctx.fillStyle = shade([92, 150, 128], this.day);
        ctx.beginPath();
        ctx.moveTo(c.x - a * 0.36, c.y - 14);
        ctx.lineTo(c.x + a * 0.36, c.y - 14);
        ctx.lineTo(c.x, c.y - 26);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "deco": {
        // electric era: stepped gold crown, a needle and a red beacon
        for (let k = 0; k < 3; k++) {
          ctx.fillStyle = shade(t.frame, this.day, 1 - k * 0.08);
          const w = a * (0.7 - k * 0.2);
          ctx.fillRect(c.x - w, c.y - 6 * (k + 1), w * 2, 6);
        }
        ctx.strokeStyle = shade(t.frame, this.day, 1.1);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - 18);
        ctx.lineTo(c.x, c.y - 40);
        ctx.stroke();
        glow(3.5, c.y - 40);
        if (night) {
          ctx.strokeStyle = "rgba(255,90,200,0.9)";
          ctx.strokeRect(c.x - a * 0.7, c.y - 6, a * 1.4, 6);
        }
        break;
      }
      case "wave": {
        // ocean era: a sail-like curved glass crest
        ctx.fillStyle = shade(t.glass, this.day, 1.2);
        ctx.beginPath();
        ctx.moveTo(c.x - a * 0.7, c.y);
        ctx.quadraticCurveTo(c.x - a * 0.2, c.y - 34, c.x + a * 0.6, c.y - 30);
        ctx.quadraticCurveTo(c.x + a * 0.1, c.y - 14, c.x + a * 0.5, c.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = night ? "rgba(120,240,255,0.9)" : "rgba(255,255,255,0.85)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
        break;
      }
      case "needle": {
        // space era: a launch needle with a dish and an orange tip
        ctx.fillStyle = shade([236, 240, 246], this.day);
        ctx.beginPath();
        ctx.moveTo(c.x - a * 0.18, c.y);
        ctx.lineTo(c.x + a * 0.18, c.y);
        ctx.lineTo(c.x + 1, c.y - 52);
        ctx.lineTo(c.x - 1, c.y - 52);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = shade([236, 240, 246], this.day, 0.9);
        ctx.beginPath();
        ctx.ellipse(c.x - 4, c.y - 22, 5, 2.4, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = shade(t.frame, this.day, 1);
        ctx.fillRect(c.x - a * 0.22, c.y - 30, a * 0.44, 3);
        glow(4, c.y - 52);
        break;
      }
      case "halo": {
        // NICS era: floating holo rings above a crystal top
        const rgb = t.frame.join(",");
        const g = ctx.createRadialGradient(c.x, c.y - 18, 0, c.x, c.y - 18, night ? 34 : 18);
        g.addColorStop(0, `rgba(${rgb},${night ? 0.5 : 0.28})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y - 18, night ? 34 : 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${rgb},0.9)`;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - 30);
        ctx.lineTo(c.x + a * 0.3, c.y - 8);
        ctx.lineTo(c.x, c.y);
        ctx.lineTo(c.x - a * 0.3, c.y - 8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(${rgb},0.95)`;
        ctx.lineWidth = 1;
        for (const [y, r] of [[c.y - 16, 1], [c.y - 26, 0.7]]) {
          ctx.beginPath();
          ctx.ellipse(c.x, y, a * r, b * r, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case "beacon": {
        ctx.fillStyle = shade(t.frame, this.day, 0.85);
        ctx.fillRect(c.x - 2, c.y - 12, 4, 12);
        const g = ctx.createRadialGradient(c.x, c.y - 14, 0, c.x, c.y - 14, night ? 26 : 12);
        g.addColorStop(0, `rgba(${t.glass.map((v) => Math.min(255, v + 90)).join(",")},0.95)`);
        g.addColorStop(1, "rgba(120,220,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y - 14, night ? 26 : 12, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
  }

  /** An isometric house standing on the centre (px, py) of a tile. */
  private drawBuilding(ctx: CanvasRenderingContext2D, px: number, py: number, id: number) {
    const b = this.buildings[id];
    if (!b) return;
    if (b.cottage) return drawCottage(ctx, px, py, b.cottage, this.cottageColors[id]!, TW, TH, this.rot, this.winter, this.ribbons.has(id) ? ribbonHex(this.ribbons.get(id)) : undefined);
    const st: BuildingStyle = b.style;
    const col = this.houseColors[id]!;
    const a = (TW / 2) * st.footprint;
    const c = (TH / 2) * st.footprint;
    let base = py;
    if (st.stilts) {
      ctx.strokeStyle = col.post;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const [dx, dy] of [[-a * 0.8, 0], [0, c * 0.8], [a * 0.8, 0]]) {
        ctx.moveTo(px + dx, py + dy);
        ctx.lineTo(px + dx, py + dy - 5);
      }
      ctx.stroke();
      base -= 5;
    }
    const H = b.floors * FLOOR_PX + (st.roof === "flat" ? 1 : 0);
    const top = base - H;
    // walls
    ctx.fillStyle = col.wl;
    ctx.beginPath();
    ctx.moveTo(px - a, base);
    ctx.lineTo(px, base + c);
    ctx.lineTo(px, top + c);
    ctx.lineTo(px - a, top);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = col.wr;
    ctx.beginPath();
    ctx.moveTo(px + a, base);
    ctx.lineTo(px, base + c);
    ctx.lineTo(px, top + c);
    ctx.lineTo(px + a, top);
    ctx.closePath();
    ctx.fill();
    // a row of windows on each floor
    ctx.fillStyle = col.win;
    const cols = b.cols;
    for (let f = 0; f < b.floors; f++) {
      const fy = base - f * FLOOR_PX - FLOOR_PX * 0.62;
      for (let k = 0; k < cols; k++) {
        const t = (k + 0.7) / (cols + 0.4);
        // left face runs from (px-a, fy) to (px, fy+c); right face mirrors it
        const lx = px - a + a * t;
        const ly = fy + c * t;
        ctx.fillRect(lx - 0.8, ly - 1.1, 1.6, 2.2);
        const rx = px + a - a * t;
        ctx.fillRect(rx - 0.8, ly - 1.1, 1.6, 2.2);
      }
    }
    if (b.balconies) {
      ctx.strokeStyle = col.roof;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let f = 1; f < b.floors; f++) {
        const fy = base - f * FLOOR_PX;
        ctx.moveTo(px - a, fy);
        ctx.lineTo(px, fy + c);
        ctx.lineTo(px + a, fy);
      }
      ctx.stroke();
    }
    if (st.roof === "deco" || st.roof === "mansion") {
      // gilded verticals and a cornice: the Jazz Age signature
      ctx.strokeStyle = col.trim;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (const t of st.roof === "deco" ? [0.2, 0.5, 0.8] : [0.15, 0.4, 0.65, 0.9]) {
        ctx.moveTo(px - a + a * t, base + c * t);
        ctx.lineTo(px - a + a * t, top + c * t);
        ctx.moveTo(px + a - a * t, base + c * t);
        ctx.lineTo(px + a - a * t, top + c * t);
      }
      ctx.moveTo(px - a, top + 1);
      ctx.lineTo(px, top + c + 1);
      ctx.lineTo(px + a, top + 1);
      ctx.stroke();
    }
    let roofTop = top;
    if (b.setback && st.roof !== "deco") {
      // a smaller penthouse floor on top
      const a2 = a * 0.62;
      const c2 = c * 0.62;
      const t2 = top - FLOOR_PX;
      ctx.fillStyle = col.roof;
      ctx.beginPath();
      ctx.moveTo(px, top - c);
      ctx.lineTo(px + a, top);
      ctx.lineTo(px, top + c);
      ctx.lineTo(px - a, top);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col.wl;
      ctx.beginPath();
      ctx.moveTo(px - a2, top);
      ctx.lineTo(px, top + c2);
      ctx.lineTo(px, t2 + c2);
      ctx.lineTo(px - a2, t2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col.wr;
      ctx.beginPath();
      ctx.moveTo(px + a2, top);
      ctx.lineTo(px, top + c2);
      ctx.lineTo(px, t2 + c2);
      ctx.lineTo(px + a2, t2);
      ctx.closePath();
      ctx.fill();
      roofTop = t2;
    }
    const k2 = b.setback && st.roof !== "deco" ? 0.62 : 1;
    this.drawRoof(ctx, px, roofTop, a * k2, c * k2, b, col);
    if (this.winter) drawLights(ctx, [[px - a, top + 0.8], [px, top + c + 0.8], [px + a, top + 0.8]], this.isNight, id);
  }

  private drawRoof(
    ctx: CanvasRenderingContext2D,
    px: number,
    top: number,
    a: number,
    c: number,
    b: Building,
    col: { wl: string; wr: string; roof: string; roofDark: string; win: string; post: string; trim: string },
  ) {
    const st = b.style;
    const diamond = (cx: number, cy: number, aa: number, cc: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - cc);
      ctx.lineTo(cx + aa, cy);
      ctx.lineTo(cx, cy + cc);
      ctx.lineTo(cx - aa, cy);
      ctx.closePath();
    };
    const pyramid = (cy: number, aa: number, cc: number, rise: number) => {
      ctx.fillStyle = col.roofDark;
      ctx.beginPath();
      ctx.moveTo(px - aa, cy);
      ctx.lineTo(px, cy - cc);
      ctx.lineTo(px + aa, cy);
      ctx.lineTo(px, cy - rise);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col.roof;
      ctx.beginPath();
      ctx.moveTo(px - aa, cy);
      ctx.lineTo(px, cy + cc);
      ctx.lineTo(px + aa, cy);
      ctx.lineTo(px, cy - rise);
      ctx.closePath();
      ctx.fill();
    };
    switch (st.roof) {
      case "flat":
        ctx.fillStyle = col.roof;
        diamond(px, top, a, c);
        ctx.fill();
        if ((st.id === "skyline" || st.id === "spire") && b.floors > 18) {
          ctx.strokeStyle = col.roof;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, top);
          ctx.lineTo(px, top - 10);
          ctx.stroke();
        }
        break;
      case "gable": {
        // ridge along the tile's x axis
        const r = c * 1.4;
        const m1 = { x: px - a / 2, y: top - c / 2 - r };
        const m2 = { x: px + a / 2, y: top + c / 2 - r };
        ctx.fillStyle = col.roofDark;
        ctx.beginPath();
        ctx.moveTo(px, top - c);
        ctx.lineTo(px + a, top);
        ctx.lineTo(m2.x, m2.y);
        ctx.lineTo(m1.x, m1.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = col.wr;
        ctx.beginPath();
        ctx.moveTo(px, top + c);
        ctx.lineTo(px + a, top);
        ctx.lineTo(m2.x, m2.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = col.roof;
        ctx.beginPath();
        ctx.moveTo(px - a, top);
        ctx.lineTo(px, top + c);
        ctx.lineTo(m2.x, m2.y);
        ctx.lineTo(m1.x, m1.y);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "dome":
        ctx.fillStyle = col.roof;
        ctx.beginPath();
        ctx.ellipse(px, top + c * 0.2, a, a * 0.85, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = col.roofDark;
        ctx.beginPath();
        ctx.ellipse(px + a * 0.35, top + c * 0.2, a * 0.65, a * 0.7, 0, Math.PI * 1.5, 0);
        ctx.lineTo(px + a * 0.35, top + c * 0.2);
        ctx.fill();
        break;
      case "cone":
        pyramid(top, a * 1.15, c * 1.15, c * 2.6);
        break;
      case "factory": {
        ctx.fillStyle = col.roof;
        diamond(px, top, a, c);
        ctx.fill();
        // saw-tooth skylights along the roof
        ctx.fillStyle = col.roofDark;
        for (let k = 0; k < 3; k++) {
          const t = (k + 0.5) / 3;
          const x0 = px - a + a * t;
          const y0 = top - c + c * t;
          ctx.beginPath();
          ctx.moveTo(x0, y0 + c * 0.55);
          ctx.lineTo(x0 + a * 0.45, y0 + c);
          ctx.lineTo(x0 + a * 0.45, y0 + c - 4);
          ctx.closePath();
          ctx.fill();
        }
        // chimney with smoke
        const cx = px + a * 0.45;
        const cy = top - c * 0.1;
        ctx.fillStyle = shade([150, 70, 56], this.day);
        ctx.fillRect(cx - 1.6, cy - 16, 3.2, 16);
        ctx.fillStyle = "rgba(220,224,230,0.55)";
        for (const [dx, dy, r] of [[1, -19, 2.4], [3, -23, 3], [6, -27, 3.6]]) {
          ctx.beginPath();
          ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "mansion": {
        // a low hipped slate roof, gold ridge, and a white portico on the front
        pyramid(top, a, c, c * 1.1);
        ctx.strokeStyle = col.trim;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(px - a, top);
        ctx.lineTo(px, top + c);
        ctx.lineTo(px + a, top);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        for (const t of [0.35, 0.5, 0.65]) ctx.fillRect(px - a + a * t - 0.5, top + c * t, 1, b.floors * FLOOR_PX);
        break;
      }
      case "deco": {
        // stepped crown of three tiers and a needle, edged in gold
        let aa = a;
        let cc = c;
        let y = top;
        for (let k = 0; k < 3; k++) {
          const na = aa * 0.72;
          const nc = cc * 0.72;
          const hgt = 6 - k;
          ctx.fillStyle = col.roof;
          diamond(px, y, aa, cc);
          ctx.fill();
          ctx.fillStyle = col.wl;
          ctx.beginPath();
          ctx.moveTo(px - na, y);
          ctx.lineTo(px, y + nc);
          ctx.lineTo(px, y + nc - hgt);
          ctx.lineTo(px - na, y - hgt);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = col.wr;
          ctx.beginPath();
          ctx.moveTo(px + na, y);
          ctx.lineTo(px, y + nc);
          ctx.lineTo(px, y + nc - hgt);
          ctx.lineTo(px + na, y - hgt);
          ctx.closePath();
          ctx.fill();
          aa = na;
          cc = nc;
          y -= hgt;
        }
        ctx.fillStyle = col.trim;
        diamond(px, y, aa, cc);
        ctx.fill();
        ctx.strokeStyle = col.trim;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, y);
        ctx.lineTo(px, y - 14);
        ctx.stroke();
        break;
      }
      case "pagoda":
        pyramid(top, a * 1.3, c * 1.3, c * 1.2);
        ctx.fillStyle = col.wl;
        ctx.fillRect(px - a * 0.45, top - c * 1.2 - 3, a * 0.9, 3);
        pyramid(top - c * 1.2 - 3, a * 0.9, c * 0.9, c * 1.6);
        break;
    }
  }

  private drawTree(ctx: CanvasRenderingContext2D, px: number, py: number, i: number) {
    const w = this.world;
    const d = w.district[i];
    const biome = d >= 0 ? w.districts[d].biome : "temperate";
    const jitter = ((i * 2654435761) >>> 0) % 7;
    const x = px + jitter - 3;
    const snow = this.isNight ? "rgba(196,210,236,0.8)" : "rgba(255,255,255,0.92)";
    ctx.fillStyle = this.tree[i];
    if (this.winter && biome === "tundra") drawFir(ctx, x, py + 1, 15, { night: this.isNight, green: this.tree[i] });
    else if (biome === "tundra" || biome === "volcanic") {
      ctx.beginPath();
      ctx.moveTo(x, py - 14);
      ctx.lineTo(x + 5, py + 1);
      ctx.lineTo(x - 5, py + 1);
      ctx.closePath();
      ctx.fill();
    } else if (biome === "oceania" || biome === "palms") {
      // palm: a leaning trunk and a crown of fronds
      ctx.strokeStyle = "rgba(120,90,60,0.95)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, py + 1);
      ctx.quadraticCurveTo(x + 1, py - 6, x + 3, py - 11);
      ctx.stroke();
      ctx.strokeStyle = this.tree[i];
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (const [dx, dy] of [[-6, 2], [6, 2], [-4, -3], [5, -3], [0, -5]]) {
        ctx.moveTo(x + 3, py - 11);
        ctx.quadraticCurveTo(x + 3 + dx * 0.5, py - 13 + dy * 0.3, x + 3 + dx, py - 11 + dy);
      }
      ctx.stroke();
      if (this.winter) {
        ctx.strokeStyle = snow;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        for (const [dx, dy] of [[-5, 1.4], [5, 1.4], [-3.4, -2.6], [4.2, -2.6]]) {
          ctx.moveTo(x + 3, py - 11.8);
          ctx.quadraticCurveTo(x + 3 + dx * 0.5, py - 13.8 + dy * 0.3, x + 3 + dx, py - 11.9 + dy);
        }
        ctx.stroke();
      }
    } else if (biome === "desert" || biome === "savanna") {
      ctx.fillRect(x - 0.8, py - 8, 1.6, 9);
      ctx.beginPath();
      ctx.ellipse(x, py - 9, 5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, py - 6, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.arc(x + 1.5, py - 4.5, 3.4, 0, Math.PI * 2);
      ctx.fill();
      if (this.winter) {
        // a cap of snow
        ctx.fillStyle = snow;
        ctx.beginPath();
        ctx.ellipse(x - 0.6, py - 9, 4, 2.2, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /** A small airliner seen from above, nose along the tile axis. */
  private drawPlane(ctx: CanvasRenderingContext2D, px: number, py: number, ax: "x" | "y", k: number) {
    // screen directions of the tile axes
    const f = ax === "x" ? { x: TW / 2, y: TH / 2 } : { x: -TW / 2, y: TH / 2 };
    const s = ax === "x" ? { x: -TW / 2, y: TH / 2 } : { x: TW / 2, y: TH / 2 };
    const P = (u: number, v: number) => ({ x: px + (f.x * u + s.x * v) * k, y: py - 3 + (f.y * u + s.y * v) * k });
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.ellipse(px + 1, py + 1, 9 * k, 4 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.isNight ? "#c8d0e0" : "#ffffff";
    const poly = (pts: [number, number][]) => {
      ctx.beginPath();
      pts.forEach(([u, v], n) => {
        const q = P(u, v);
        if (n) ctx.lineTo(q.x, q.y);
        else ctx.moveTo(q.x, q.y);
      });
      ctx.closePath();
      ctx.fill();
    };
    poly([[-0.42, -0.04], [0.4, -0.04], [0.46, 0], [0.4, 0.04], [-0.42, 0.04]]); // fuselage
    poly([[0.02, -0.04], [-0.12, -0.36], [-0.18, -0.36], [-0.1, -0.04], [-0.1, 0.04], [-0.18, 0.36], [-0.12, 0.36], [0.02, 0.04]]); // wings
    poly([[-0.34, -0.03], [-0.44, -0.14], [-0.47, -0.14], [-0.42, 0], [-0.47, 0.14], [-0.44, 0.14], [-0.34, 0.03]]); // tail
    ctx.fillStyle = "#3a8fd6";
    poly([[0.3, -0.035], [0.38, -0.03], [0.38, 0.03], [0.3, 0.035]]);
  }

  private axis(x: number, y: number, kinds: Kind[]): "x" | "y" {
    const n = this.world.size;
    const at = (xx: number, yy: number) => xx >= 0 && yy >= 0 && xx < n && yy < n && kinds.includes(this.kinds[yy * n + xx]);
    const horiz = (at(x - 1, y) ? 1 : 0) + (at(x + 1, y) ? 1 : 0);
    const vert = (at(x, y - 1) ? 1 : 0) + (at(x, y + 1) ? 1 : 0);
    return horiz >= vert ? "x" : "y";
  }

  /** A world axis as seen on screen: a quarter turn swaps x and y. */
  private viewAxis(ax: "x" | "y"): "x" | "y" {
    return this.rot % 2 ? (ax === "x" ? "y" : "x") : ax;
  }

  private drawRail(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
    const ax = this.viewAxis(this.axis(x, y, ["rail", "railbridge", "station"]));
    // unit vectors of the tile's x and y axes on screen
    const ux = ax === "x" ? [TW / 2, TH / 2] : [-TW / 2, TH / 2];
    const vx = ax === "x" ? [-TW / 2, TH / 2] : [TW / 2, TH / 2];
    const cx = px;
    const cy = py + TH / 2;
    ctx.strokeStyle = "rgba(40,30,26,0.75)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (const off of [-0.18, 0.18]) {
      ctx.moveTo(cx - ux[0] / 2 + vx[0] * off, cy - ux[1] / 2 + vx[1] * off);
      ctx.lineTo(cx + ux[0] / 2 + vx[0] * off, cy + ux[1] / 2 + vx[1] * off);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(60,44,36,0.5)";
    ctx.beginPath();
    for (const t of [-0.3, 0, 0.3]) {
      ctx.moveTo(cx + ux[0] * t - vx[0] * 0.28, cy + ux[1] * t - vx[1] * 0.28);
      ctx.lineTo(cx + ux[0] * t + vx[0] * 0.28, cy + ux[1] * t + vx[1] * 0.28);
    }
    ctx.stroke();
  }

  private drawRunway(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
    const wax = this.axis(x, y, ["runway"]);
    if ((wax === "x" ? x : y) % 2) return;
    const ax = this.viewAxis(wax);
    const u = ax === "x" ? [TW / 2, TH / 2] : [-TW / 2, TH / 2];
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px - u[0] * 0.3, py + TH / 2 - u[1] * 0.3);
    ctx.lineTo(px + u[0] * 0.3, py + TH / 2 + u[1] * 0.3);
    ctx.stroke();
  }

  /** Owned plots: tiles and borders of mine and of others, as paths kept until the owners or the view change. */
  private ownedShapes() {
    const have = this.ownedCache;
    if (have && have.owned === this.owned && have.rot === this.rot) return have;
    const n = this.world.size;
    const shape = () => ({ fill: new Path2D(), edge: new Path2D(), inner: new Path2D() });
    const next = { owned: this.owned, rot: this.rot, mine: shape(), others: shape() };
    for (const [id, mine] of this.owned) {
      const plot = this.world.plots[id];
      // Expo Park is for everybody: no owner's lines across it
      if (!plot || this.parkPlot(id)) continue;
      const to = mine ? next.mine : next.others;
      const own = new Set(plot.tiles);
      for (const t of plot.tiles) {
        const { x, y } = this.viewOf(t);
        const px = ((x - y) * TW) / 2;
        const py = ((x + y) * TH) / 2 - this.elev[t];
        const top = [px, py], right = [px + TW / 2, py + TH / 2], bottom = [px, py + TH], left = [px - TW / 2, py + TH / 2];
        // never closed: a fill closes it, and closePath() gets slower with every tile already in the path
        to.fill.moveTo(px, py);
        for (const [cx, cy] of [right, bottom, left]) to.fill.lineTo(cx, cy);
        const side = (nx: number, ny: number, a: number[], b: number[]) => {
          const next = this.worldAt(nx, ny);
          if (own.has(next)) return;
          // my plots side by side read as one estate: only a faint line between them
          const beside = mine && next >= 0 ? this.world.plotOf[next] : -1;
          const line = beside >= 0 && this.owned.get(beside) ? to.inner : to.edge;
          line.moveTo(a[0], a[1]);
          line.lineTo(b[0], b[1]);
        };
        side(x, y - 1, top, right);
        side(x + 1, y, right, bottom);
        side(x, y + 1, bottom, left);
        side(x - 1, y, left, top);
      }
    }
    return (this.ownedCache = next);
  }

  private drawOwned() {
    const { ctx } = this;
    const { mine, others } = this.ownedShapes();
    const k = 1 / Math.max(this.camera.scale, 0.35);
    const L = OWNED_LOOK;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const [shape, look] of [[others, L.others], [mine, L.mine]] as const) {
      if (look.fill) {
        ctx.fillStyle = look.fill;
        ctx.fill(shape.fill);
      }
      if (look.edge) {
        ctx.strokeStyle = look.edge;
        ctx.lineWidth = look.width * k;
        ctx.stroke(shape.edge);
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 0.8 * k;
        ctx.stroke(shape.inner);
        ctx.globalAlpha = 1;
      }
    }
  }

  private highlight(id: number | null, fill: string, stroke: string | null) {
    if (id === null) return;
    const plot = this.world.plots[id];
    if (!plot) return;
    const { ctx } = this;
    const n = this.world.size;
    // in the plot window the building itself is what the resident looks at: nothing over it, nor over
    // the tiles its roof hides
    const clear = !this.liftSelected && !!stroke && !!this.buildings[id];
    const top = clear ? this.viewTile(plot.anchor.x, plot.anchor.y) : null;
    ctx.fillStyle = fill;
    if (plot.ground) {
      // the slopes of Expo Hills as they lie, the garden of Expo Park flat on its quay
      const o = this.seaPoint(PARK_MID.x, PARK_MID.y);
      for (const t of plot.tiles) {
        const x = tileX(n, t), y = tileY(n, t), z = inPark(x, y) ? this.elev[t] : 0;
        const p = inHills(x, y) ? this.hills.tile(x, y, this.rot) : [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([a, b]) => { const q = this.seaPoint(x + a, y + b); return [q.px - o.px, q.py - o.py - z]; });
        if (!p) continue;
        ctx.beginPath();
        p.forEach(([a, b], i) => (i ? ctx.lineTo(o.px + a, o.py + b) : ctx.moveTo(o.px + a, o.py + b)));
        ctx.closePath();
        ctx.fill();
      }
    }
    // the plot window shows the ground of an island itself, also of one that is only planned
    const bare = !this.liftSelected && plot.island !== undefined;
    for (const t of plot.tiles) {
      if (bare || plot.ground || this.landPlan.has(t)) continue;
      const { x, y } = this.viewOf(t);
      if (top && x <= top.x && x >= top.x - 1 && y <= top.y && y >= top.y - 1) continue;
      const px = ((x - y) * TW) / 2;
      const py = ((x + y) * TH) / 2 - this.elev[t];
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + TW / 2, py + TH / 2);
      ctx.lineTo(px, py + TH);
      ctx.lineTo(px - TW / 2, py + TH / 2);
      ctx.closePath();
      ctx.fill();
    }
    if (stroke && !clear) {
      const { px, py } = this.at(plot.anchor.x, plot.anchor.y);
      const k = 1 / Math.max(this.camera.scale, 0.25);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2 * k;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py - 26 * k);
      ctx.stroke();
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.arc(px, py - 30 * k, 6 * k, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** While the map moves: a dot on the spot the place line names, and a light on the plot it took the name from. */
  private drawPlaceDot(time: number) {
    const { cx, cy, scale } = this.camera;
    const was = this.dotCam;
    if (cx !== was.cx || cy !== was.cy || scale !== was.scale) this.dotCam = { cx, cy, scale, at: time };
    const a = Math.min(1, 1 - (time - this.dotCam.at - DOT_STAY) / DOT_FADE);
    if (a <= 0 || this.placeY === null || this.selectedPlot !== null || this.follow || this.sitting) return;
    const place = this.placeHere(this.placeY);
    if (!place) return;
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = a;
    if ("pier" in place) {
      const deck = [...this.lanternAt].filter(([, p]) => p.district === place.pier).map(([t]) => this.at(t % this.world.size, Math.floor(t / this.world.size)));
      ctx.beginPath();
      ctx.moveTo(deck[0].px, deck[0].py);
      ctx.lineTo(deck[deck.length - 1].px, deck[deck.length - 1].py);
      ctx.strokeStyle = "rgba(120,240,255,0.45)";
      ctx.lineWidth = TH;
      ctx.lineCap = "round";
      ctx.stroke();
    } else if (!("park" in place || "hills" in place)) this.highlight(place.id, "rgba(120,240,255,0.5)", null);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.beginPath();
    ctx.arc(this.width / 2, this.placeY, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.strokeStyle = "rgba(6,40,56,0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawTower(time: number) {
    const c = this.world.center;
    if (this.second && this.at(this.second.anchor.x, this.second.anchor.y).py < this.at(c, c).py) {
      this.drawSecond(time);
      this.drawTowerAt(time, c, c, 1.6, TOWER_HEIGHT, 0.55, this.towerSelected, 12);
    } else {
      this.drawTowerAt(time, c, c, 1.6, TOWER_HEIGHT, 0.55, this.towerSelected, 12);
      this.drawSecond(time);
    }
  }

  private drawSecond(time: number) {
    if (!this.second) return;
    this.drawTowerAt(time, this.second.anchor.x, this.second.anchor.y, 1.9, SECOND_HEIGHT, 0.32, this.secondSelected, 40);
  }

  /** A landmark tower on a tile: two glass faces narrowing to the top, floor bands, a beacon. */
  private drawTowerAt(time: number, x: number, y: number, size: number, H: number, taper: number, selected: boolean, bands: number) {
    const { ctx } = this;
    const { px: bx, py: ty } = this.at(x, y);
    const by = ty + TH / 2;
    const hw = size * (TW / 2);
    const hh = size * (TH / 2);
    const night = this.isNight;
    const gl = ctx.createLinearGradient(bx - hw, 0, bx, 0);
    gl.addColorStop(0, night ? "#2a3566" : "#9fb4d8");
    gl.addColorStop(1, night ? "#3c4c8a" : "#c9d7ee");
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.moveTo(bx - hw, by);
    ctx.lineTo(bx, by + hh);
    ctx.lineTo(bx, by + hh * taper - H);
    ctx.lineTo(bx - hw * taper, by - H);
    ctx.closePath();
    ctx.fill();
    const gr = ctx.createLinearGradient(bx, 0, bx + hw, 0);
    gr.addColorStop(0, night ? "#222b55" : "#7f96c0");
    gr.addColorStop(1, night ? "#161d3d" : "#6a80aa");
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(bx + hw, by);
    ctx.lineTo(bx, by + hh);
    ctx.lineTo(bx, by + hh * taper - H);
    ctx.lineTo(bx + hw * taper, by - H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = night ? "rgba(140,220,255,0.4)" : "rgba(255,255,255,0.35)";
    ctx.lineWidth = 0.8;
    for (let f = 1; f < bands; f++) {
      const t = f / bands;
      const w = hw * (1 - (1 - taper) * t);
      const h2 = hh * (1 - (1 - taper) * t);
      const y = by - H * t;
      ctx.beginPath();
      ctx.moveTo(bx - w, y);
      ctx.lineTo(bx, y + h2);
      ctx.lineTo(bx + w, y);
      ctx.stroke();
    }
    ctx.fillStyle = night ? "#5d6fb8" : "#e8eefb";
    ctx.beginPath();
    ctx.moveTo(bx, by - H - hh * taper);
    ctx.lineTo(bx + hw * taper, by - H);
    ctx.lineTo(bx, by - H + hh * taper);
    ctx.lineTo(bx - hw * taper, by - H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = night ? "#a8c4ff" : "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by - H);
    ctx.lineTo(bx, by - H - 46);
    ctx.stroke();
    const pulse = 0.65 + 0.35 * Math.sin(time / 700);
    const glowR = (night ? 110 : 56) * (0.8 + 0.2 * pulse);
    const g = ctx.createRadialGradient(bx, by - H - 50, 0, bx, by - H - 50, glowR);
    g.addColorStop(0, `rgba(170,250,255,${0.95 * pulse})`);
    g.addColorStop(0.25, `rgba(90,210,255,${0.45 * pulse})`);
    g.addColorStop(1, "rgba(90,210,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by - H - 50, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e9ffff";
    ctx.beginPath();
    ctx.arc(bx, by - H - 50, 4, 0, Math.PI * 2);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = "rgba(160,250,255,0.95)";
      ctx.lineWidth = 2 / Math.max(this.camera.scale, 0.25);
      ctx.beginPath();
      ctx.moveTo(bx - hw - 4, by);
      ctx.lineTo(bx, by + hh + 3);
      ctx.lineTo(bx + hw + 4, by);
      ctx.stroke();
    }
  }

  /** Arcade signs: a round badge on a short pole over each plot with an attraction. */
  private drawAttractions(time: number) {
    if (!this.attractions.size) return;
    const { ctx } = this;
    const k = 1 / this.camera.scale;
    const r = 11 * k;
    const pulse = 0.5 + 0.5 * Math.sin(time / 380);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${13 * k}px Inter, system-ui, sans-serif`;
    for (const [id, a] of this.attractions) {
      const p = this.world.plots[id];
      if (!p) continue;
      const { px, py } = this.at(p.anchor.x, p.anchor.y);
      const y = py - 34 * k;
      const col = a.ai ? "56,232,255" : "255,92,210";
      ctx.strokeStyle = `rgba(${col},0.9)`;
      ctx.lineWidth = 2 * k;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, y + r);
      ctx.stroke();
      ctx.fillStyle = `rgba(${col},${0.18 + 0.22 * pulse})`;
      ctx.beginPath();
      ctx.arc(px, y, r * (1.35 + 0.35 * pulse), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(${col},0.95)`;
      ctx.beginPath();
      ctx.arc(px, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0b1030";
      ctx.fillText(a.glyph, px, y + 0.5 * k);
    }
  }

  /** Drifting mist over Terra Incognita: soft puffs that breathe and slide slowly. */
  private drawFog(time: number) {
    if (!this.fog.puffs.length) return;
    const { ctx } = this;
    const t = time / 1000;
    ctx.save();
    for (const p of this.fog.puffs) {
      const dx = Math.sin(t * 0.05 + p.ph) * 1.6;
      const dy = Math.cos(t * 0.04 + p.ph * 1.3) * 1.1;
      const { px, py } = this.atPoint(p.x + dx, p.y + dy);
      const rr = p.r * TW * (0.9 + 0.12 * Math.sin(t * 0.3 + p.ph));
      if (!this.onScreen(px, py, rr)) continue;
      const g = ctx.createRadialGradient(px, py - 18, 0, px, py - 18, rr);
      const a = this.isNight ? 0.34 : 0.46;
      g.addColorStop(0, `rgba(236,240,248,${a})`);
      g.addColorStop(0.55, `rgba(222,228,240,${a * 0.55})`);
      g.addColorStop(1, "rgba(220,226,238,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py - 18, rr, rr * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** The rim of the disk in world pixels: an ellipse on screen, the same for every turn of the map. */
  private rim() {
    const c = this.world.size / 2;
    const R = c + RIM_SEA;
    return { a: (R * Math.SQRT2 * TW) / 2, b: (R * Math.SQRT2 * TH) / 2, cy: c * TH };
  }

  /** Height of the ice wall at an angle of the rim: ragged peaks and saddles, never the same twice. */
  private static wallAt(t: number): number {
    const v = 0.62 + 0.2 * Math.sin(5 * t + 1.3) + 0.12 * Math.sin(17 * t + 0.4) + 0.1 * Math.abs(Math.sin(53 * t + 2.1)) - 0.06 * Math.abs(Math.sin(131 * t));
    return WALL_PX * Math.max(0.32, Math.min(1, v));
  }

  /** Streams of sea pouring off the front edge of the disk into space (drawn once, sparkles every frame). */
  private get falls() {
    if (this.fallList) return this.fallList;
    const r = rngOf(29);
    const list: { t: number; w: number; len: number; a: number; sp: number; ph: number }[] = [];
    for (let k = 0; k < 150; k++)
      list.push({ t: 0.02 * Math.PI + r() * 0.96 * Math.PI, w: 24 + r() * 90, len: 400 + r() * r() * 4200, a: 0.18 + r() * 0.42, sp: 2600 + r() * 2600, ph: r() });
    list.sort((p, q) => q.len - p.len);
    this.fallList = list;
    return list;
  }
  private fallList: { t: number; w: number; len: number; a: number; sp: number; ph: number }[] | null = null;

  /** Stars of open space behind the disk, in screen space, drifting a little as the camera moves. */
  private drawStars(g: CanvasRenderingContext2D) {
    if (!this.stars) {
      const r = rngOf(41);
      this.stars = Array.from({ length: 420 }, () => ({ x: r(), y: r(), s: r() < 0.08 ? 1.6 + r() : 0.5 + r() * 0.9, a: 0.35 + r() * 0.65 }));
    }
    const W = this.ground.width, H = this.ground.height;
    const ox = this.camera.cx * this.camera.scale * 0.03 * this.dpr, oy = this.camera.cy * this.camera.scale * 0.03 * this.dpr;
    const k = this.isNight ? 1 : 0.8;
    for (const st of this.stars) {
      const x = (((st.x * W - ox) % W) + W) % W;
      const y = (((st.y * H - oy) % H) + H) % H;
      g.fillStyle = `rgba(230,238,255,${st.a * k})`;
      g.fillRect(x, y, st.s * this.dpr, st.s * this.dpr);
    }
  }
  private stars: { x: number; y: number; s: number; a: number }[] | null = null;

  /**
   * The world as a round disk floating in space: the rock it rests on hanging below, its edge with the sea
   * pouring over it into space, the open sea around the charted square (RIM_SEA tiles, kept for the lands to
   * come, cut into water plots) and the far ice wall. The disk is the same for every turn of the map.
   */
  private drawDisk(g: CanvasRenderingContext2D) {
    const { a, b, cy } = this.rim();
    const night = this.isNight;
    const K = 540;
    const at = (t: number, dy = 0): [number, number] => [a * Math.cos(t), cy + b * Math.sin(t) + dy];
    // what part of the world is on the screen: the underside is skipped when only the top is in view
    const sc = this.camera.scale;
    const v = { x0: this.camera.cx - this.width / 2 / sc, x1: this.camera.cx + this.width / 2 / sc, y0: this.camera.cy - this.height / 2 / sc, y1: this.camera.cy + this.height / 2 / sc };
    if (v.y1 > cy) this.drawUnderside(g, v);
    // the sea of the disk: deep blue to the charted square, paler and misty towards the ice
    const deep: RGB = [14, 52, 104];
    g.save();
    g.translate(0, cy);
    g.scale(1, b / a);
    const sea = g.createRadialGradient(0, 0, 0, 0, 0, a);
    sea.addColorStop(0, shade(deep, this.day));
    sea.addColorStop(0.9, shade(deep, this.day));
    sea.addColorStop(0.955, shade([60, 110, 160], this.day));
    sea.addColorStop(1, shade([190, 214, 234], this.day));
    g.fillStyle = sea;
    g.beginPath();
    g.arc(0, 0, a, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // the far side of the ice wall shows its inner face
    this.drawIce(g, Math.PI, 2 * Math.PI, night ? ["rgb(150,176,206)", "rgb(96,130,170)"] : ["rgb(244,250,255)", "rgb(176,214,240)"]);
  }

  /** The near side of the ice wall, its outer face: it stands before the sea and the islands behind it. */
  private drawIceFront(g: CanvasRenderingContext2D) {
    this.drawIce(g, 0, Math.PI, this.isNight ? ["rgb(120,150,186)", "rgb(70,104,146)"] : ["rgb(214,236,252)", "rgb(132,184,222)"]);
  }

  /** The ice wall along a part of the rim, with these colours. */
  private drawIce(g: CanvasRenderingContext2D, from: number, to: number, light: [string, string]) {
    const { a, b, cy } = this.rim();
    const night = this.isNight;
    const K = 540;
    const at = (t: number, dy = 0): [number, number] => [a * Math.cos(t), cy + b * Math.sin(t) + dy];
    g.beginPath();
    for (let i = 0; i <= K / 2; i++) {
      const t = from + ((to - from) * i) / (K / 2);
      const [x, y] = at(t);
      g.lineTo(x, y - WorldRenderer.wallAt(t));
    }
    for (let i = K / 2; i >= 0; i--) g.lineTo(...at(from + ((to - from) * i) / (K / 2)));
    g.closePath();
    const gr = g.createLinearGradient(0, cy - b - WALL_PX, 0, cy + b);
    gr.addColorStop(0, light[0]);
    gr.addColorStop(1, light[1]);
    g.fillStyle = gr;
    g.fill();
    // the crest of the ice catches the light
    g.beginPath();
    for (let i = 0; i <= K / 2; i++) {
      const t = from + ((to - from) * i) / (K / 2);
      const [x, y] = at(t);
      g.lineTo(x, y - WorldRenderer.wallAt(t));
    }
    g.strokeStyle = night ? "rgba(200,220,245,0.7)" : "rgba(255,255,255,0.95)";
    g.lineWidth = 9;
    g.stroke();
  }

  /** Under the rim: the rock the disk rests on, its edge, and the sea pouring off it into space. */
  private drawUnderside(g: CanvasRenderingContext2D, v: { x0: number; x1: number; y0: number; y1: number }) {
    const { a, b, cy } = this.rim();
    const night = this.isNight;
    const K = 540;
    const at = (t: number, dy = 0): [number, number] => [a * Math.cos(t), cy + b * Math.sin(t) + dy];
    // the rock beneath: a ragged cone from the edge down into space
    const r = rngOf(53);
    g.save();
    g.beginPath();
    const steps = 90;
    g.moveTo(-a, cy + RIM_PX);
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      const depth = ROOT_PX * Math.pow(1 - Math.pow(Math.abs(2 * u - 1), 1.5), 0.85);
      g.lineTo(-a + 2 * a * u + (r() - 0.5) * a * 0.03, cy + RIM_PX + depth * (0.82 + r() * 0.3));
    }
    g.lineTo(a, cy + RIM_PX);
    for (let i = 0; i <= K / 2; i++) g.lineTo(...at((i / (K / 2)) * Math.PI, RIM_PX));
    g.closePath();
    const rock = g.createLinearGradient(0, cy, 0, cy + RIM_PX + ROOT_PX);
    rock.addColorStop(0, night ? "rgb(96,78,60)" : "rgb(170,136,98)");
    rock.addColorStop(0.3, night ? "rgb(70,56,44)" : "rgb(134,104,74)");
    rock.addColorStop(0.75, night ? "rgb(36,30,26)" : "rgb(72,56,42)");
    rock.addColorStop(1, "rgb(16,14,14)");
    g.fillStyle = rock;
    g.fill();
    // strata and cracks across the rock
    g.clip();
    g.lineCap = "round";
    for (let k = 0; k < 70; k++) {
      const x = -a + r() * 2 * a;
      const y = cy + RIM_PX + r() * ROOT_PX * 0.8;
      const len = 300 + r() * 1600;
      g.strokeStyle = r() < 0.5 ? "rgba(20,14,10,0.35)" : "rgba(190,160,120,0.14)";
      g.lineWidth = 10 + r() * 40;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + len * 0.5, y + (r() - 0.5) * 300, x + len, y + (r() - 0.3) * 260);
      g.stroke();
    }
    g.restore();
    // the edge of the disk: sea and spray over the brim
    g.beginPath();
    for (let i = 0; i <= K / 2; i++) g.lineTo(...at((i / (K / 2)) * Math.PI));
    for (let i = K / 2; i >= 0; i--) g.lineTo(...at((i / (K / 2)) * Math.PI, RIM_PX));
    g.closePath();
    const edge = g.createLinearGradient(0, cy + b - 10, 0, cy + b + RIM_PX);
    edge.addColorStop(0, night ? "rgb(70,110,150)" : "rgb(150,200,236)");
    edge.addColorStop(1, night ? "rgb(36,60,90)" : "rgb(90,140,190)");
    g.fillStyle = edge;
    g.fill();
    // the falls: streams of sea pouring into space, longest first
    for (const f of this.falls) {
      const [x, y] = at(f.t);
      if (x + f.w < v.x0 || x - f.w > v.x1 || y > v.y1 || y + RIM_PX + f.len < v.y0) continue;
      const gr = g.createLinearGradient(0, y, 0, y + RIM_PX + f.len);
      gr.addColorStop(0, `rgba(236,246,255,${f.a})`);
      gr.addColorStop(0.25, `rgba(206,228,250,${f.a * 0.75})`);
      gr.addColorStop(1, "rgba(190,215,245,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x - f.w / 2, y);
      g.lineTo(x + f.w / 2, y);
      g.lineTo(x + f.w * 0.7, y + RIM_PX + f.len);
      g.lineTo(x - f.w * 0.7, y + RIM_PX + f.len);
      g.closePath();
      g.fill();
    }
  }

  /** Sparkles running down the falls at the front edge of the disk, every frame. */
  private drawFalls(time: number) {
    const { ctx } = this;
    const { a, b, cy } = this.rim();
    const k = 1 / this.camera.scale;
    ctx.save();
    for (const f of this.falls) {
      if (f.len < 900) continue;
      const x = a * Math.cos(f.t);
      const y0 = cy + b * Math.sin(f.t);
      const p = (time / f.sp + f.ph) % 1;
      const y = y0 + (RIM_PX + f.len) * p * p;
      if (!this.onScreen(x, y, 200)) continue;
      const len = 120 + 260 * p;
      const gr = ctx.createLinearGradient(0, y - len, 0, y);
      gr.addColorStop(0, "rgba(255,255,255,0)");
      gr.addColorStop(1, `rgba(255,255,255,${0.55 * (1 - p)})`);
      ctx.fillStyle = gr;
      ctx.fillRect(x - Math.max(f.w * 0.25, 2 * k), y - len, Math.max(f.w * 0.5, 4 * k), len);
    }
    ctx.restore();
  }

  /** Is a circle in world pixels at least partly on the canvas? */
  private onScreen(px: number, py: number, r: number): boolean {
    const m = this.ctx.getTransform();
    const sx = m.a * px + m.c * py + m.e, sy = m.b * px + m.d * py + m.f;
    const sr = r * Math.hypot(m.a, m.b);
    const { width, height } = this.ctx.canvas;
    return sx + sr > 0 && sy + sr > 0 && sx - sr < width && sy - sr < height;
  }

  /** Height of the ground at a point of the world, world pixels. */
  private elevAt(p: Point): number {
    return this.elev[tileAt(this.world.size, Math.round(p.x), Math.round(p.y))] ?? 0;
  }

  /** The bridge across the strait: finished, a suspension bridge; before that the built span solid, the rest dashed. A sign with its name. */
  private drawBridge(time: number, b: NonNullable<WorldRenderer["bridge"]>, stone: boolean) {
    const { ctx } = this;
    const k = 1 / this.camera.scale;
    const a = this.atPoint(b.from.x, b.from.y);
    const z = this.atPoint(b.to.x, b.to.y);
    if (!this.onScreen((a.px + z.px) / 2, (a.py + z.py) / 2, Math.hypot(z.px - a.px, z.py - a.py) / 2 + 240 + 60 * k)) return null;
    const lift = 10;
    const built = b.pct >= 1;
    const mx = a.px + (z.px - a.px) * Math.min(1, b.pct);
    const my = a.py + (z.py - a.py) * Math.min(1, b.pct);
    ctx.save();
    ctx.lineCap = "round";
    const look = { scale: this.camera.scale, day: this.day, night: this.isNight, time, still: this.still, ends: [this.elevAt(b.from), this.elevAt(b.to)] as [number, number] };
    const sea = (x: number, y: number) => this.seaPoint(x, y);
    if (stone && b.pct > 0) drawStoneBridge(ctx, sea, b.from, b.to, look, Math.min(1, b.pct));
    else if (built) drawStraitBridge(ctx, sea, b.from, b.to, look);
    if (!built) {
      ctx.lineWidth = Math.max(6, 3 * k);
      ctx.strokeStyle = "rgba(255,214,120,0.55)";
      ctx.setLineDash([Math.max(10, 6 * k), Math.max(8, 5 * k)]);
      ctx.lineDashOffset = -time / 60;
      ctx.beginPath();
      ctx.moveTo(mx, my - lift);
      ctx.lineTo(z.px, z.py - lift);
      ctx.stroke();
      ctx.setLineDash([]);
      if (b.pct > 0 && !stone) {
        ctx.strokeStyle = "rgba(255,196,60,0.95)";
        ctx.lineWidth = Math.max(8, 4 * k);
        ctx.beginPath();
        ctx.moveTo(a.px, a.py - lift);
        ctx.lineTo(mx, my - lift);
        ctx.stroke();
      }
      // the crane at the working end
      ctx.fillStyle = "rgba(255,196,60,0.95)";
      ctx.beginPath();
      ctx.arc(mx, my - lift, Math.max(5, 3 * k), 0, Math.PI * 2);
      ctx.fill();
    }
    const text = built ? `🌉 ${b.label}` : `🌉 ${b.label} · ${Math.floor(b.pct * 100)}%`;
    ctx.font = `700 ${12 * k}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = ctx.measureText(text).width + 14 * k;
    // the sign of the stone bridge keeps clear of the cloud at its far end
    const mid = stone ? 0.36 : 0.5;
    const cx = a.px + (z.px - a.px) * mid;
    // over the towers of the finished bridge, so that the name hides none of it
    const cy = a.py + (z.py - a.py) * mid - (stone && b.pct > 0 ? stoneBridgeTop(this.camera.scale) + 18 * k : built ? straitBridgeTop(this.camera.scale) + 14 * k : lift + 26 * k);
    ctx.fillStyle = "rgba(40,28,6,0.82)";
    roundRect(ctx, cx - tw / 2, cy - 11 * k, tw, 22 * k, 11 * k);
    const sign = { x0: cx - tw / 2, y0: cy - 11 * k, x1: cx + tw / 2, y1: cy + 11 * k };
    ctx.fill();
    ctx.fillStyle = "#ffe7a8";
    ctx.fillText(text, cx, cy + 0.5 * k);
    ctx.restore();
    return sign;
  }

  private drawFounderPosts() {
    if (this.camera.scale < 0.8 || !this.founders.size) return;
    const r = this.visibleRange();
    for (const [id, mark] of this.founders) {
      const p = this.world.plots[id];
      if (!p || p.water) continue;
      const { x, y } = this.viewTile(p.anchor.x, p.anchor.y);
      if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1) continue;
      const { px, py } = this.at(p.anchor.x, p.anchor.y);
      drawFounderPost(this.ctx, px - 6, py + TH / 2 - 1.5, mark, this.isNight);
    }
  }

  /** The names of the founders and first friends before their steles, read without a tap. The letters never get smaller than on the labels. */
  private drawStelePosts() {
    this.stelePosts = [];
    this.monumentPosts = [];
    const s = this.camera.scale;
    if (s < STELE_NAMES_SCALE) return;
    const c = this.world.center;
    const size = Math.max(3.4, 10.5 / s);
    for (const { m, px, py } of monumentSpots((x, y) => this.seaPoint(x, y))) {
      const text = this.monumentOwners[m.id] ?? (s > 1.7 ? this.monumentFree : "");
      if (text) this.monumentPosts.push({ id: m.id, ...drawNamePost(this.ctx, px, py + m.half * 0.5 * PARK_ZOOM + size * 2.6, [text], size) });
    }
    for (const { m, px, py } of hillSpots((x, y) => this.seaPoint(x, y))) {
      const text = this.monumentOwners[m.id] ?? (s > 1.7 ? this.monumentFree : "");
      if (text) this.monumentPosts.push({ id: m.id, ...drawNamePost(this.ctx, px, py + m.half * 0.5 * m.zoom + size * 2.6, [text], size) });
    }
    const spots = STELES.map((b) => ({ b, ...this.atPoint(c + b.dx, c + b.dy) })).sort((p, q) => p.py - q.py);
    for (const { b, px, py } of spots) {
      const names = this.steleNames[b.id];
      if (!names?.length) continue;
      const rows = plateRows(names, s > 2 ? 3 : 1);
      const y = py + 13 + size * 2.1 * rows.length * 0.5;
      this.stelePosts.push({ id: b.id, ...drawNamePost(this.ctx, px, y, rows, size) });
    }
  }

  /** Mushrooms, berries and nuts between the trees, in a warm glow that breathes. */
  private drawFinds(time: number) {
    const { ctx } = this;
    const s = this.camera.scale;
    if (s < FIND_SCALE) return;
    const k = Math.max(1, 1.8 / s);
    for (const f of this.finds) {
      const { px, py } = this.at(f.x, f.y);
      const r = 19 * k * (1 + Math.sin(time / 600 + f.slot * 1.3) * 0.08);
      const glow = ctx.createRadialGradient(px, py - 4 * k, 2 * k, px, py - 4 * k, r);
      glow.addColorStop(0, "rgba(255,238,150,0.85)");
      glow.addColorStop(0.5, "rgba(255,226,120,0.38)");
      glow.addColorStop(1, "rgba(255,226,120,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py - 4 * k, r, 0, Math.PI * 2);
      ctx.fill();
      drawFind(ctx, f.kind, px, py, k);
    }
  }

  private drawSales() {
    const s = this.camera.scale;
    if (s < 0.3 || !this.sales.size) return;
    const r = this.visibleRange();
    for (const [id, sale] of this.sales) {
      const p = this.world.plots[id];
      if (!p) continue;
      const { x, y } = this.viewTile(p.anchor.x, p.anchor.y);
      if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1) continue;
      const { px, py } = this.at(p.anchor.x, p.anchor.y);
      const lift = this.liftNow.id === id ? this.liftNow.h : 0;
      // close up the board stands on the near edge of the plot; the price stays readable at every zoom
      if (s < 1.7) drawSaleTag(this.ctx, px, py - 14 - lift, sale.price, 1 / s);
      else drawSaleSign(this.ctx, px + (this.founders.has(id) ? 12 : -7), py + 3.5 - lift, this.saleWord, sale.price, this.isNight, Math.max(0.62, 2 / s));
    }
  }

  private drawLabels() {
    const { ctx } = this;
    const w = this.world;
    const n = w.size;
    const s = this.camera.scale;
    const k = 1 / s;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const font = (px: number, weight = 600) => `${weight} ${px * k}px Inter, system-ui, sans-serif`;
    const pill = (text: string, x: number, y: number, size: number, fg: string, bg: string) => {
      ctx.font = font(size, 700);
      const tw = ctx.measureText(text).width + 12 * k;
      ctx.fillStyle = bg;
      roundRect(ctx, x - tw / 2, y - (size * 0.85 + 2) * k, tw, (size * 1.7 + 4) * k, (size * 0.85 + 2) * k);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.fillText(text, x, y + 0.5 * k);
    };
    const at = (x: number, y: number) => this.at(x, y);

    // district names
    if (s < 1.2) {
      const taken: { x: number; y: number }[] = [];
      for (const d of w.districts) {
        if (d.capital || this.fogTile[tileAt(n, d.x, d.y)]) continue;
        const { px, py } = at(d.x, d.y);
        if (taken.some((q) => Math.abs(q.x - px) * s < 120 && Math.abs(q.y - py) * s < 24)) continue;
        taken.push({ x: px, y: py });
        pill(d.name, px, py - 14 * k, s > 0.3 ? 12 : 11, "#ffffff", "rgba(10,18,40,0.72)");
      }
    }
    // Terra Incognita: one name for the whole veiled land
    if (this.fog.label) {
      const { px, py } = at(this.fog.label.x, this.fog.label.y);
      pill("TERRA INCOGNITA", px, py - 30 * k, s > 0.3 ? 15 : 13, "#f4f7ff", "rgba(60,70,100,0.78)");
      pill("Uncharted · under the mist", px, py - 2 * k, 10, "#dfe6f5", "rgba(60,70,100,0.6)");
    }
    if (this.isle.veiled) {
      const { px, py } = this.seaPoint(TOWER_AT.x, TOWER_AT.y);
      pill(this.isleLabels[0], px, py - 150 - 15 * k, s > 0.3 ? 15 : 12, "#f4f7ff", "rgba(60,70,100,0.78)");
      if (s > 0.09) pill(this.isleLabels[1], px, py - 150 + 13 * k, 10, "#dfe6f5", "rgba(60,70,100,0.6)");
    }
    // airports and stations
    if (s > 0.12) {
      for (const a of w.airports) {
        const { px, py } = at(a.x, a.y);
        pill(`✈ ${a.name}`, px, py - 26 * k, 11, "#0b1a3a", "rgba(255,255,255,0.88)");
      }
    }
    if (s > 0.35) {
      for (const st of w.stations) {
        const { px, py } = at(st.x, st.y);
        pill("🚉", px, py - 12 * k, 11, "#ffffff", "rgba(180,50,40,0.85)");
      }
    }
    // tower name
    {
      const { px, py } = at(w.center, w.center);
      ctx.font = font(13, 700);
      ctx.fillStyle = this.isNight ? "#dffbff" : "#0b1a3a";
      ctx.fillText(this.labels.tower, px, py - TOWER_HEIGHT - 110);
    }
    // seats of government on the plaza
    if (s > 0.35) {
      for (const b of CIVIC) {
        const label = this.civicLabels[b.id];
        if (!label) continue;
        const { px, py } = at(w.center + b.dx, w.center + b.dy);
        pill(label, px, py + 12 * k, 10, "#fff7dc", this.busyCivic.has(b.id) ? "rgba(10,120,90,0.88)" : "rgba(60,48,20,0.82)");
      }
    }
    // the steles of the founders: only close up, the seats of government come first
    if (s > 1.7) {
      for (const b of STELES) {
        const label = this.steleLabels[b.id];
        if (!label) continue;
        const { px, py } = this.atPoint(w.center + b.dx, w.center + b.dy);
        const post = this.stelePosts.find((q) => q.id === b.id);
        pill(label, px, (post ? post.y1 : py) + 12 * k, 10, "#ffe9b0", "rgba(74,44,20,0.88)");
      }
    }
    // Expo Park: its name from afar, the names of the monuments close up
    if (s > 0.12 && s < 1.7) {
      const { px, py } = parkFront((x, y) => this.seaPoint(x, y));
      pill(PARK_NAME, px, py + 24 * k, s > 0.3 ? 12 : 11, "#fff3cf", "rgba(120,74,14,0.88)");
      const mid = this.seaPoint(PARK_MID.x, PARK_MID.y);
      const b = this.hills.ready ? this.hills.box(this.rot) : null;
      if (b) pill(HILLS_NAME, mid.px + (b.x0 + b.x1) / 2, mid.py + b.y1 + 8 * k, s > 0.3 ? 12 : 11, "#fff3cf", "rgba(24,92,58,0.88)");
    }
    if (s > 1.7) {
      if (this.hills.ready)
        for (const { m, px, py } of hillSpots((x, y) => this.seaPoint(x, y))) {
          const label = this.monumentLabels[m.id];
          const post = this.monumentPosts.find((q) => q.id === m.id);
          if (label) pill(label, px, post ? post.y1 + 12 * k : py + m.half * 0.5 * m.zoom + 12 * k, 10, "#ffe9b0", "rgba(74,44,20,0.88)");
        }
      for (const m of MONUMENTS) {
        const label = this.monumentLabels[m.id];
        if (!label) continue;
        const { px, py } = this.seaPoint(PARK_MID.x + m.dx, PARK_MID.y + m.dy);
        const post = this.monumentPosts.find((q) => q.id === m.id);
        pill(label, px, (post ? post.y1 : py) + 12 * k, 10, "#ffe9b0", "rgba(74,44,20,0.88)");
      }
    }
    // the wall of the 100 Founders, with how many numbers are left
    if (this.wall && s > 0.9) {
      const { px, py } = wallSpot((x, y) => this.seaPoint(x, y));
      pill(this.wall.label, px, py + 20 * k, 11, "#3b1d00", "rgba(255,206,84,0.95)");
    }
    // islands that residents named, one label for all lots of an island
    if (s > 0.5) {
      const named = new Map<string, Plot[]>();
      for (const p of w.plots) if (p.name) named.set(`${p.island}:${p.name}`, [...(named.get(`${p.island}:${p.name}`) ?? []), p]);
      for (const lots of named.values()) {
        const tiles = lots.flatMap((p) => p.tiles);
        const mean = (f: (n: number, t: number) => number) => tiles.reduce((sum, t) => sum + f(w.size, t), 0) / tiles.length;
        const { px, py } = this.atPoint(mean(tileX), Math.max(...tiles.map((t) => tileY(w.size, t))));
        pill(lots[0].name!, px, py + 14 * k, 11, "#fff7dc", "rgba(12,70,84,0.85)");
      }
    }
    // street names and house numbers when zoomed in
    if (s > 0.9) {
      const r = this.visibleRange();
      // skip labels that would overlap one already drawn
      const placed: { x: number; y: number }[] = [];
      for (const road of w.roads) {
        const { x, y } = this.viewTile(road.mid.x, road.mid.y);
        if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1) continue;
        const { px, py } = at(road.mid.x, road.mid.y);
        if (placed.some((q) => Math.abs(q.x - px) * s < 130 && Math.abs(q.y - py) * s < 26)) continue;
        placed.push({ x: px, y: py });
        pill(road.name, px, py, 10, "#ffffff", "rgba(40,44,60,0.85)");
      }
      ctx.font = font(10, 600);
      ctx.fillStyle = "rgba(10,20,30,0.8)";
      for (const p of w.plots) {
        if (p.water) continue;
        const { x, y } = this.viewTile(p.anchor.x, p.anchor.y);
        if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1) continue;
        const { px, py } = at(p.anchor.x, p.anchor.y);
        ctx.fillText(String(p.number), px, py + TH / 2);
      }
    }
  }
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Crops of the open lowland on wild palm isles: patches of fields in rows, some fallow. */
const FIELD_CROPS: [RGB, RGB][] = [
  [[214, 196, 92], [190, 170, 76]],
  [[150, 204, 84], [118, 176, 68]],
  [[196, 214, 120], [170, 190, 96]],
  [[226, 170, 84], [200, 146, 70]],
];
function fieldColor(i: number, size: number, h: number): RGB | null {
  if (h > 0.3) return null;
  const x = i % size;
  const y = (i - x) / size;
  const bx = Math.floor(x / 5);
  const by = Math.floor(y / 4);
  const k = (Math.imul(bx, 73856093) ^ Math.imul(by, 19349663)) >>> 0;
  if (k % 5 >= 3) return null;
  const [a, b] = FIELD_CROPS[(k >>> 3) % FIELD_CROPS.length];
  return ((k >>> 7) & 1 ? x : y) % 2 ? a : b;
}

/** A colour seen through mist: blended toward a pale blue-grey. */
function mist(c: RGB, a: number): RGB {
  return [c[0] + (198 - c[0]) * a, c[1] + (206 - c[1]) * a, c[2] + (222 - c[2]) * a] as RGB;
}

/** Small seeded random numbers (mulberry32). */
function rngOf(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
