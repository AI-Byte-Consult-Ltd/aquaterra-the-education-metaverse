import type { Language } from "@/i18n/translations";
import type { TechError } from "./api";
import type { CraftError } from "./craft";

const n = (v: number) => v.toLocaleString("en");

const en = {
  n,
  title: "City Technology",
  short: "Technology",
  backToWorld: "Back to the world",
  intro:
    "Every land of the world climbs the eras on its own: the founding lands stand in the Electric Age, newly opened lands start in the Stone Age. Give TIDE and goods from your storehouse to the era being researched; when its goal is met, NICS AI runs the research in its lab at First Light Tower and the era opens in that land. Each era brings its own homes and skyscrapers. Nothing that already stands is ever taken away.",
  eras: {
    stone: { name: "Stone Age", tag: "First settlers", unlocks: "Huts of mud, wood and thatch around a campfire. Where every new land begins." },
    medieval: { name: "Middle Ages", tag: "Towns and crafts", unlocks: "Timber-framed houses with red tile roofs and banners. Homes only, no skyscrapers yet." },
    steam: { name: "Steam Age", tag: "Factories and ferries", unlocks: "Brick villas with smoking chimneys, clock-tower skyscrapers. Opened the industry and the ferries." },
    electric: { name: "Electric Age", tag: "Skyscrapers and maglev", unlocks: "Art Deco homes with neon trim, gold-crowned towers. Opened skyscrapers and the maglev." },
    ocean: { name: "Ocean Age", tag: "Cities on the water", unlocks: "Homes on stilts above a lagoon with sea-view domes, wave-crest glass towers." },
    space: { name: "Space Age", tag: "Orbit and the planets", unlocks: "Habitat homes with domes and dishes, launch-needle towers. Orbit opened early, so nothing there changes." },
    nics: { name: "NICS Era", tag: "Smart districts", unlocks: "NICS smart homes with holo rings, crystal towers that glow at night." },
  } as Record<string, { name: string; tag: string; unlocks: string }>,
  /** Name of an era by number, also for eras added later without their own text yet. */
  eraName: (e: number) => ({ 6: "Stone Age", 7: "Middle Ages", 1: "Steam Age", 2: "Electric Age", 3: "Ocean Age", 4: "Space Age", 5: "NICS Era" } as Record<number, string>)[e] ?? `Era ${e}`,
  realmIntro: (name: string) => `Every land researches its own eras. ${name}:`,
  startHere: "Where this land begins",
  modernLocked: "This land is still in an early era: modern homes and skyscrapers come with the Electric Age. Build in the style of the eras it has opened.",
  beyond: "Beyond the NICS Era",
  beyondText: "The tree keeps growing into the future. New eras are added as the city reaches them, with their own homes, towers and recipes. Nothing opened before is ever closed.",
  founding: "Open since the founding",
  open: "Open",
  researching: "NICS AI is researching",
  readyIn: (h: number) => (h < 1 ? "ready within the hour" : `ready in ${n(Math.ceil(h))} h`),
  current: "Taking gifts now",
  locked: "Later",
  goal: "Goal",
  progress: (p: number) => `${Math.floor(p * 100)}% funded`,
  research: (h: number) => `then ${n(h)} h of research by NICS AI`,
  patrons: "Patrons",
  noPatrons: "Be the first patron of this era.",
  yourGifts: (t: number, u: number) => `You gave ${n(t)} TIDE and ${n(u)} goods`,
  giveTide: "Give TIDE",
  give: "Give",
  have: (v: number) => `you have ${n(v)}`,
  free: (v: number) => `${n(v)} TIDE to spend`,
  signIn: "Sign in to give to the city research.",
  thanks: "Thank you. The city is one step closer.",
  opened: "The era is funded. NICS AI starts the research.",
  buildEra: "Era designs",
  eraLocked: "Research this era in City Technology",
  workshop: {
    title: "Workshop",
    short: "Workshop",
    intro:
      "Turn simple goods into complex ones: timber and iron into furniture, steel, copper and oil into an engine, an engine into a car or a boat. You discover a recipe yourself the first time your storehouse holds every one of its ingredients. Crafted goods sell on the market and to the Reserve for more than their parts.",
    recipes: "Recipes",
    unknown: (count: number, hint: string) => `??? · ${count} ingredients, one of them is ${hint}`,
    eraNeeded: (era: string) => `Opens with the ${era}`,
    makers: (v: number) => `${n(v)} ${v === 1 ? "resident knows" : "residents know"} it`,
    worth: (v: number) => `worth ${v.toLocaleString("en", { maximumFractionDigits: 2 })} TIDE`,
    canMake: (v: number) => `you can make ${n(v)}`,
    craft: "Craft",
    crafted: (q: number, what: string) => `Crafted ${n(q)} × ${what}`,
    discovered: (what: string) => `New recipe discovered: ${what}!`,
    autoMade: (q: number, what: string) => `Your automatic lines made ${n(q)} × ${what}`,
    lines: "Automatic lines",
    linesIntro: (rate: number, cap: number, fee: number, max: number) =>
      `A line on your plot crafts one recipe by itself, ${n(rate)} an hour from your storehouse, and keeps working for up to ${n(cap)} hours while you are away. Set-up ${n(fee)} TIDE to the State Treasury, up to ${n(max)} lines.`,
    made: (v: number) => `made ${n(v)} so far`,
    addLine: "Set up a line",
    plot: "Plot",
    recipe: "Recipe",
    stop: "Stop",
    noKnown: "Discover a recipe first: collect its ingredients from farms, industry and Orbit.",
    storehouse: "Storehouse",
    errors: {
      session: "Please sign in again.",
      recipe: "No such recipe.",
      era: "This recipe belongs to an era the city has not researched yet.",
      unknown: "Discover this recipe first.",
      qty: "Choose how many to craft.",
      insufficient: "Not enough in your storehouse.",
      not_owner: "This is not your plot.",
      too_many: "You run the most lines allowed.",
      action: "Something went wrong. Please try again.",
      network: "No connection to the city. Please try again.",
    } satisfies Record<CraftError, string>,
  },
  errors: {
    session: "Please sign in again.",
    era: "This era is not taking gifts now.",
    nothing: "Choose how much to give.",
    full: "This part of the goal is already met.",
    insufficient: "Not enough. Welcome coins can only buy land.",
    good: "This era does not need that good.",
    action: "Something went wrong. Please try again.",
    network: "No connection to the city. Please try again.",
  } satisfies Record<TechError, string>,
};

export type TechStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, TechStrings>> = { en };
export const techStrings = (lang: Language): TechStrings => registry[lang] ?? en;
