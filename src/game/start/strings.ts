import type { Language } from "@/i18n/translations";

const en = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "A living simulation world of oceans and islands, co-run by NICS AI",
  loading: ["Raising the islands", "Filling the oceans", "Lighting the city", "Waking NICS AI"],
  ready: "World ready",
  tipLabel: "NICS tip",
  tips: [
    "Coastal plots can hold a pier, and boats need one to dock.",
    "The Star Caravan comes through the Star Gate three times a day and stays two hours.",
    "Every new resident starts with 1,000 Tide.",
    "Farms grow on whole plots. Sell the harvest on the City Market.",
    "Terra Incognita waits under the fog in the west. The Bridge opens it.",
    "Every land climbs its own tech tree, from the Stone Age to NICS.",
    "Laws are proposed and voted by residents in the Commonwealth.",
  ],
  continueAs: (name: string) => `Continue as ${name}`,
  continueHint: "Back to your plots",
  enter: "Enter world",
  start: "Start playing",
  startHint: "Free, no sign-up · look around first",
  signIn: "I already live here",
  signInHint: "Sign in with your email code",
  switchAccount: "Switch account",
  site: "About AquaTerra",
};

export type StartStrings = typeof en;

const registry: Partial<Record<Language, StartStrings>> = { en };

export const startStrings = (lang: Language): StartStrings => registry[lang] ?? en;
