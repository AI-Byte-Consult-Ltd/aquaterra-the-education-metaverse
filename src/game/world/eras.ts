/**
 * Eras of the city technology tree (server/tech/tech.sql) and the building designs each era brings.
 *
 * A design number below ERA_BASE is the founding catalogue and never changes. Era designs are
 * era * ERA_BASE + k: the server builds one only once its era is open, the map draws it with its
 * own materials, roof and ornament (steam chimneys, Art Deco neon, homes on stilts, space domes,
 * NICS holo rings).
 */
import type { Plot } from "./generator";
import type { RGB } from "./palette";
import type { Cottage, CottageForm, CottageRoof, MaterialId } from "./cottages";
import type { Facade, Profile, Top } from "./buildings";

export const ERA_BASE = 100000;
export const ERAS = [1, 2, 3, 4, 5] as const;
export type Era = (typeof ERAS)[number];
export const ERA_KEYS: Record<Era, string> = { 1: "steam", 2: "electric", 3: "ocean", 4: "space", 5: "nics" };
/** Era designs offered on one plot, per era and kind. */
export const ERA_CHOICES = 3;

export const eraOf = (design: number): Era | 0 => {
  const e = Math.floor(design / ERA_BASE);
  return e >= 1 && e <= 5 ? (e as Era) : 0;
};
export const eraDesign = (era: Era, k: number) => era * ERA_BASE + k;

const hash = (n: number) => {
  let h = (n | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 16), 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};
const pick = <T,>(a: readonly T[], h: number) => a[h % a.length];

interface CottageEra {
  forms: CottageForm[];
  roofs: CottageRoof[];
  materials: { id: MaterialId; wall: RGB; wall2: RGB }[];
  roofTones: RGB[];
  glazing: Cottage["glazing"][];
  chimney?: boolean;
  solar?: boolean;
  pool?: boolean;
}

const COTTAGE_ERAS: Record<Era, CottageEra> = {
  // Victorian brick, slate and copper, chimneys with smoke
  1: {
    forms: ["long", "ell", "barn", "twin", "split"], roofs: ["gable", "hip"],
    materials: [
      { id: "brick", wall: [150, 70, 52], wall2: [222, 206, 180] },
      { id: "brick", wall: [120, 62, 50], wall2: [70, 62, 58] },
      { id: "charred", wall: [86, 74, 66], wall2: [176, 120, 72] },
    ],
    roofTones: [[58, 62, 70], [92, 150, 128], [74, 66, 62]], glazing: ["panes"], chimney: true,
  },
  // Art Deco: cream and black, gold trim, neon at the parapet
  2: {
    forms: ["cube", "split", "cantilever", "long"], roofs: ["flat"],
    materials: [
      { id: "cream", wall: [240, 228, 200], wall2: [36, 38, 44] },
      { id: "graphite", wall: [44, 46, 54], wall2: [212, 176, 96] },
      { id: "sandstone", wall: [226, 204, 164], wall2: [40, 96, 112] },
    ],
    roofTones: [[212, 176, 96]], glazing: ["band", "slits"],
  },
  // homes on stilts above the water line, glass and white decks
  3: {
    forms: ["pavilion", "cantilever", "long", "cube"], roofs: ["flat", "green"],
    materials: [
      { id: "white", wall: [246, 248, 246], wall2: [80, 170, 190] },
      { id: "sage", wall: [190, 214, 206], wall2: [248, 248, 244] },
      { id: "concrete", wall: [214, 226, 230], wall2: [40, 110, 140] },
    ],
    roofTones: [[220, 232, 236]], glazing: ["full", "corner"], pool: true,
  },
  // habitat modules: white shells, domes and dishes
  4: {
    forms: ["cube", "pavilion", "split"], roofs: ["flat"],
    materials: [
      { id: "white", wall: [236, 240, 246], wall2: [120, 132, 150] },
      { id: "concrete", wall: [200, 206, 216], wall2: [236, 120, 60] },
      { id: "white", wall: [244, 244, 248], wall2: [60, 80, 120] },
    ],
    roofTones: [[180, 190, 204]], glazing: ["slits", "band"], solar: true,
  },
  // NICS smart homes: dark crystal glass with cyan light and a holo ring
  5: {
    forms: ["cantilever", "split", "twin", "cube"], roofs: ["flat"],
    materials: [
      { id: "graphite", wall: [34, 40, 56], wall2: [70, 220, 236] },
      { id: "charred", wall: [24, 28, 40], wall2: [150, 120, 250] },
      { id: "graphite", wall: [50, 58, 80], wall2: [230, 240, 255] },
    ],
    roofTones: [[30, 34, 48]], glazing: ["full", "band"],
  },
};

/** An era cottage: its own form, roof, materials and ornament, still different on every plot. */
export function eraCottage(plot: Plot, base: Cottage, era: Era, k: number): Cottage {
  const e = COTTAGE_ERAS[era];
  const h = hash(plot.id * 7919 + era * 104729 + k * 613);
  const g = hash(h + 17);
  const form = pick(e.forms, h);
  let roof = pick(e.roofs, h >>> 5);
  if (form === "pavilion" && roof !== "flat" && roof !== "green") roof = "flat";
  const mat = pick(e.materials, (h >>> 9) + k);
  const floors: 1 | 2 = form === "cantilever" ? 2 : form === "pavilion" ? 1 : (g & 1) === 0 ? 2 : 1;
  return {
    ...base,
    form,
    roof,
    floors,
    material: mat.id,
    glazing: pick(e.glazing, g >>> 3),
    pool: e.pool ?? base.pool,
    solar: e.solar ? roof === "flat" : false,
    chimney: !!e.chimney && (roof === "gable" || roof === "hip"),
    wall: mat.wall,
    wall2: mat.wall2,
    roofColor: pick(e.roofTones, g >>> 7),
    era,
  };
}

interface TowerEra {
  glass: RGB[];
  frame: RGB[];
  facades: Facade[];
  top: Top;
  profiles: Profile[];
  names: string[];
}
export const TOWER_ERAS: Record<Era, TowerEra> = {
  1: { glass: [[150, 78, 58], [126, 66, 52], [170, 104, 76]], frame: [[226, 212, 186], [70, 64, 60]], facades: ["grid", "bands"], top: "clock", profiles: ["slab", "podium"], names: ["Foundry", "Clockworks", "Ironside", "Gaslight"] },
  2: { glass: [[40, 44, 56], [62, 58, 52], [228, 214, 184]], frame: [[212, 176, 96], [230, 222, 200]], facades: ["fins"], top: "deco", profiles: ["stepped", "taper"], names: ["Voltaire", "Lumen", "Edison", "Neon"] },
  3: { glass: [[70, 180, 200], [96, 200, 210], [50, 140, 180]], frame: [[244, 248, 248], [180, 214, 220]], facades: ["curtain", "bands"], top: "wave", profiles: ["taper", "twin", "slab"], names: ["Tidewater", "Coral", "Leviathan", "Atoll"] },
  4: { glass: [[200, 210, 226], [170, 182, 204], [226, 230, 238]], frame: [[240, 120, 60], [90, 100, 120]], facades: ["grid", "fins"], top: "needle", profiles: ["taper", "stepped"], names: ["Apollo", "Orion", "Zenith", "Vega"] },
  5: { glass: [[30, 40, 66], [44, 30, 76], [20, 60, 80]], frame: [[80, 230, 240], [170, 130, 255]], facades: ["curtain"], top: "halo", profiles: ["twin", "taper", "podium"], names: ["NICS Prism", "Synapse", "Cortex", "Lattice"] },
};

/** Look of an era skyscraper for a plot: picked from the era's own glass, frame, facade, top and profile. */
export function eraTowerLook(plot: Plot, era: Era, k: number) {
  const e = TOWER_ERAS[era];
  const h = hash(plot.id * 104723 + era * 7907 + k * 911);
  return {
    glass: pick(e.glass, h),
    frame: pick(e.frame, h >>> 4),
    facade: pick(e.facades, h >>> 8),
    top: e.top,
    profile: pick(e.profiles, h >>> 12),
    name: `${pick(e.names, h >>> 16)} ${["Tower", "Heights", "One", "Spire"][(h >>> 20) % 4]}`,
  };
}
