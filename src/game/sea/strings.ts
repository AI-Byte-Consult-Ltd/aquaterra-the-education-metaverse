import type { Language } from "@/i18n/translations";
import type { SeaError } from "./api";

const n = (v: number) => (Math.round(v * 100) / 100).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : m ? `${m}m` : `${s % 60}s`;
};

const en = {
  n,
  dur,
  title: "Sea & Finds",
  short: "Sea & Finds",
  intro:
    "The ocean is the heart of AquaTerra. Send your boat to the fishing grounds and bring home fish, shrimp and mussels for your storehouse. Every haul may bring up a Find: shells, shipwreck treasures, lost cargo of the Star Caravan, relics of the First Ones and fragments of NICS. Complete a set for the Museum of the Sea. Own plots that belong together and they earn more.",
  signIn: "Sign in to go to sea",
  tabs: { fishing: "Fishing", finds: "Finds", collections: "Collections" },
  free: (v: number) => `${n(v)} TIDE free`,
  // fishing
  boatsTitle: "Your fleet",
  boats: { dinghy: "Dinghy", trawler: "Trawler", explorer: "Deep explorer" } as Record<string, string>,
  boatIcon: { dinghy: "🛶", trawler: "🚢", explorer: "🛳️" } as Record<string, string>,
  boatNote: (mult: number, find: number) => `Catch ×${mult}${find ? ` · +${find}% chance of a Find` : ""}`,
  buy: (price: number) => `Buy · ${n(price)} TIDE`,
  owned: "In your harbour",
  grounds: { shallows: "Sunlit Shallows", reef: "Coral Reef", open: "Open Ocean", abyss: "The Abyss" } as Record<string, string>,
  groundIcon: { shallows: "🏝️", reef: "🪸", open: "🌊", abyss: "🌑" } as Record<string, string>,
  groundNote: (hours: number, fuel: number, find: number) => `${hours} h · ${fuel ? `fuel ${fuel} TIDE` : "no fuel"} · Find ${find}%`,
  needs: (boat: string) => `Needs a ${boat}`,
  sail: "Set sail",
  atSea: (left: string) => `At sea · back in ${left}`,
  back: "Back in port",
  haul: "Bring in the haul",
  idle: "In port",
  chooseGround: "Choose a fishing ground",
  pier: (pct: number) => `Your pier adds ${pct}% to every catch.`,
  noPier: (pct: number) => `Build a pier on a coastal plot to catch ${pct}% more.`,
  haulsToday: (a: number, b: number) => `Hauls today: ${a} of ${b}`,
  store: "Sea goods in your storehouse",
  storeHint: "Sell them at the Reserve or on the Harvest Market.",
  toMarket: "Open the market",
  noBoat: "Buy your first boat to start fishing. A dinghy is enough for the shallows and the reef.",
  // finds
  comb: "Walk along the shore",
  combDone: "You walked the shore today. Come back tomorrow.",
  combHint: (pct: number) => `Once a day, free: ${pct}% chance of a Find.`,
  rarity: { 1: "Common", 2: "Uncommon", 3: "Rare", 4: "Legendary" } as Record<number, string>,
  sets: {
    shells: "Shells of the Lagoon",
    wreck: "The Sunken Galleon",
    caravan: "Lost Cargo of the Star Caravan",
    deep: "Creatures of the Deep",
    firstones: "Relics of the First Ones",
    nics: "Fragments of NICS",
  } as Record<string, string>,
  finds: {
    cowrie: "Cowrie", scallop: "Scallop", conch: "Pink Conch", nautilus: "Nautilus", pearl: "Black Pearl",
    anchor: "Rusted Anchor", bell: "Ship's Bell", compass: "Brass Compass", logbook: "Captain's Log", doubloon: "Gold Doubloon",
    spicejar: "Spice Jar", silk: "Silk Scarf", lamp: "Desert Lamp", astrolabe: "Astrolabe", sapphire: "Star Sapphire",
    jelly: "Glow Jelly", lure: "Angler's Lure", tooth: "Giant Tooth", crystal: "Abyss Crystal", krakeneye: "Kraken's Eye",
    tablet: "Clay Tablet", bronzekey: "Bronze Key", idol: "Stone Idol", starmap: "Star Map", crown: "Crown of the First King",
    shard: "Data Shard", buoy: "Signal Buoy", core: "Memory Core", prism: "Prism Lens", seed: "Seed of First Light",
  } as Record<string, string>,
  findIcon: {
    cowrie: "🐚", scallop: "🦪", conch: "🐌", nautilus: "🌀", pearl: "⚫",
    anchor: "⚓", bell: "🔔", compass: "🧭", logbook: "📜", doubloon: "🪙",
    spicejar: "🫙", silk: "🧣", lamp: "🪔", astrolabe: "🔭", sapphire: "💎",
    jelly: "🪼", lure: "🎣", tooth: "🦷", crystal: "🔮", krakeneye: "👁️",
    tablet: "🪨", bronzekey: "🗝️", idol: "🗿", starmap: "🗺️", crown: "👑",
    shard: "💾", buoy: "📡", core: "🧠", prism: "🔷", seed: "🌟",
  } as Record<string, string>,
  bank: (tide: number) => `Give to the Museum · ${n(tide)} TIDE`,
  banked: (times: number) => `Given to the Museum ${times}×`,
  setOf: (have: number, all: number) => `${have} of ${all}`,
  sell: (tide: number) => `Sell spare · ${n(tide)}`,
  unknown: "Not found yet",
  leaders: "Top collectors",
  leaderLine: (sets: number, finds: number) => `${sets} sets · ${finds} kinds of Finds`,
  noLeaders: "Nobody has found anything yet: be the first.",
  // collections
  collIntro: (cap: number) =>
    `Plots that belong together earn more. Each plot of a finished collection gets an extra share of its own income (the 1% a day). A plot counts once, with its best bonus. The bonus waits up to ${cap} days.`,
  colls: {
    neighbours: "Good Neighbours", quarter: "Quarter Holder", patron: "District Patron",
    harbour: "Harbour Master", fleet: "Lord of the Waters", coast: "Coastline", islands: "Islander", explorer: "Explorer",
  } as Record<string, string>,
  collIcon: { neighbours: "🏘️", quarter: "🏙️", patron: "🏛️", harbour: "⚓", fleet: "🌊", coast: "🏖️", islands: "🏝️", explorer: "🧭" } as Record<string, string>,
  collRule: {
    district: (n: number) => `${n} land plots in one district`,
    water: (n: number) => `${n} water plots`,
    coastal: (n: number) => `${n} plots on the coast`,
    isles: (n: number) => `Plots on ${n} different isles (the dearest on each counts)`,
    districts: (n: number) => `Plots in ${n} districts (the dearest in each counts)`,
  },
  bonus: (pct: number) => `+${pct}% income`,
  done: (plots: number) => `Complete · ${plots} plots`,
  have: (a: number, b: number) => `${Math.min(a, b)} of ${b}`,
  best: (d: string) => `best: ${d}`,
  pending: (v: number) => `${n(v)} TIDE waiting`,
  collect: "Collect bonus",
  bonusPlots: (k: number) => `${k} of your plots earn a bonus`,
  buyPlots: "Find plots on the map",
  // log and toasts
  log: "Your sea log",
  logLine: {
    boat: (w: string) => `Bought a ${w}`,
    trip: (w: string) => `Sailed to ${w}`,
    haul: (w: string, u: number) => `Haul from ${w}: ${u} goods`,
    comb: (w: string) => (w ? `Found on the shore: ${w}` : "Walked the shore, nothing found"),
    set: (w: string) => `Set given to the Museum: ${w}`,
    sell: (w: string, u: number) => `Sold ${u}× ${w}`,
    collect: () => "Collection bonus",
  },
  boughtToast: (b: string) => `${b} is waiting in your harbour`,
  sailedToast: (g: string) => `Sailed to ${g}`,
  hauledToast: (goods: string) => `Haul: ${goods}`,
  foundToast: (f: string, r: string) => `A Find! ${f} (${r})`,
  nothingFound: "The sea gave nothing today",
  bankedToast: (s: string, t: number) => `${s} is in the Museum: +${n(t)} TIDE`,
  soldToast: (t: number) => `Sold to the Museum: +${n(t)} TIDE`,
  collectedToast: (t: number) => `Collection bonus: +${n(t)} TIDE`,
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    owned: "You already own this boat.",
    insufficient: "Not enough free TIDE (welcome TIDE cannot be spent here).",
    no_boat: "You need this boat first.",
    boat_small: "This ground needs a bigger boat.",
    at_sea: "This boat is already at sea.",
    not_ready: "The boat is not back yet.",
    limit: "Enough fishing for today: the sea needs rest. Come back tomorrow.",
    done: "Already done today.",
    incomplete: "You need one of each Find of this set.",
    qty: "You do not have that many.",
    nothing: "No bonus yet.",
    treasury_empty: "The Reserve cannot pay right now.",
    action: "Something went wrong. Please try again.",
    network: "No connection to the city. Please try again.",
  } satisfies Record<SeaError, string>,
};

export type SeaStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, SeaStrings>> = { en };
export const seaStrings = (lang: Language): SeaStrings => registry[lang] ?? en;
