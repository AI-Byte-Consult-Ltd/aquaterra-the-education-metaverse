import type { Language } from "@/i18n/translations";
import type { TechError } from "./api";

const n = (v: number) => v.toLocaleString("en");

const en = {
  n,
  title: "City Technology",
  short: "Technology",
  backToWorld: "Back to the world",
  intro:
    "The whole city climbs five eras together. Give TIDE and goods from your storehouse to the era being researched; when its goal is met, NICS AI runs the research in its lab at First Light Tower and the era opens for everyone. Each era brings its own homes and skyscrapers. Nothing that already stands is ever taken away.",
  eras: {
    steam: { name: "Steam Age", tag: "Factories and ferries", unlocks: "Brick villas with smoking chimneys, clock-tower skyscrapers. Opened the industry and the ferries." },
    electric: { name: "Electric Age", tag: "Skyscrapers and maglev", unlocks: "Art Deco homes with neon trim, gold-crowned towers. Opened skyscrapers and the maglev." },
    ocean: { name: "Ocean Age", tag: "Cities on the water", unlocks: "Homes on stilts above a lagoon with sea-view domes, wave-crest glass towers." },
    space: { name: "Space Age", tag: "Orbit and the planets", unlocks: "Habitat homes with domes and dishes, launch-needle towers. Orbit opened early, so nothing there changes." },
    nics: { name: "NICS Era", tag: "Smart districts", unlocks: "NICS smart homes with holo rings, crystal towers that glow at night." },
  } as Record<string, { name: string; tag: string; unlocks: string }>,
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
