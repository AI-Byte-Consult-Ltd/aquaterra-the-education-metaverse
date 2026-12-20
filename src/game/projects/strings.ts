import type { Language } from "@/i18n/translations";
import type { Rank } from "./api";

const en = {
  title: "City Projects",
  short: "Bridge",
  backToWorld: "Back to the world",
  intro:
    "Some things no resident can build alone. The whole city builds them together: give building materials, food for the workers and Tide, and watch the work grow on the map.",
  projects: {
    bridge: {
      name: "Bridge to Terra Incognita",
      label: "Bridge",
      body:
        "Beyond the strait in the far west lies Terra Incognita, uncharted land under a mist. Nobody knows what waits there. When the bridge is finished, the first expeditions can cross into the mist, and the first explorers will name its coasts.",
    },
  } as Record<string, { name: string; label: string; body: string }>,
  done: "Finished",
  doneOn: (d: string) => `Finished on ${d}. Thank you, builders!`,
  progress: (pct: number) => `${pct}% built`,
  tide: "Tide",
  food: {
    food: "Food for the workers",
    seafood: "Seafood for the workers",
  } as Record<string, string>,
  foodHint: {
    food: "Fruit, vegetables, grain, tea and coffee from your farms, counted in TIDE value. Flowers are not food.",
    seafood: "Mussels, shrimp and fish from your sea farms, counted in TIDE value.",
  } as Record<string, string>,
  tideValue: (n: number) => `${n.toLocaleString("en")} TIDE`,
  partLine: (given: number, goal: number) => `${given.toLocaleString("en")} / ${goal.toLocaleString("en")}`,
  youHave: (n: number) => `you have ${n.toLocaleString("en")}`,
  give: "Give",
  giveAll: (n: number) => `Give ${n.toLocaleString("en")}`,
  amount: "Amount",
  gave: (n: number, what: string) => `Thank you! You gave ${n.toLocaleString("en")} ${what} to the city.`,
  howToGet: "Make materials at",
  builders: "Builders",
  noBuilders: "Nobody has given yet. Be the first name on the bridge.",
  buildersCount: (n: number) => `${n} ${n === 1 ? "builder" : "builders"} so far`,
  mine: (v: number) => `Your gifts are worth ${v.toLocaleString("en")} TIDE.`,
  builderRule: (min: number) => `Gifts are counted at the Reserve price (Tide 1:1). Gifts worth ${min} TIDE or more make you a Builder. Materials are used by the works; Tide goes to the project fund of the state. No tax on gifts.`,
  signIn: "Sign in to give.",
  districts: "District levels",
  districtsIntro: (t: number, c: number, m: number) =>
    `A district grows with what residents make of it: NPC residents of the homes on owned plots, plus the jobs of its companies and farms. Settlement from the first home, Town from ${t}, City from ${c}, Metropolis from ${m}.`,
  noDistricts: "No district has grown yet.",
  levels: { frontier: "Frontier", settlement: "Settlement", town: "Town", city: "City", metropolis: "Metropolis" } as Record<string, string>,
  score: (p: number, j: number) => `${p.toLocaleString("en")} residents · ${j.toLocaleString("en")} jobs`,
  toNext: (n: number, lvl: string) => `${n.toLocaleString("en")} more to ${lvl}`,
  yourRank: "Your rank",
  ranks: {
    newcomer: { name: "Newcomer", next: "Buy your first plot to become a Settler." },
    settler: { name: "Settler", next: "Build a home, plant a field or set up a company to become a Homesteader." },
    homesteader: { name: "Homesteader", next: "Give to a city project to become a Builder." },
    builder: { name: "Builder", next: "Next: explorer of Terra Incognita, once the bridge is open." },
  } satisfies Record<Rank, { name: string; next: string }>,
  errors: {
    session: "Please sign in again.",
    not_found: "This project does not exist.",
    done: "This project is already finished.",
    not_needed: "The project does not need this.",
    complete: "This part is already complete.",
    units: "Enter how much to give.",
    insufficient: "Not enough Tide in your wallet.",
    nothing: "Your storehouse has none of this.",
    action: "Something went wrong.",
    network: "No connection. Please try again.",
  },
  // morning briefing on the world map
  brief: {
    label: "NICS AI · Morning briefing",
    hello: (rank: string) => `Good to see you, ${rank}.`,
    streak: (d: number, best: number) => (d > 1 ? `${d} days in a row` : "Day 1") + (best > d ? ` · best ${best}` : ""),
    week: (day: number, prize: number) => `Day ${day} of 7 · ${prize.toLocaleString("en")} TIDE for a full week`,
    weekPaid: (prize: number) => `7 days in a row: ${prize.toLocaleString("en")} TIDE weekly prize is in your wallet!`,
    weekEmpty: "7 days in a row! The Reserve could not pay the prize today.",
    explorer: (seen: number, all: number, prize: number) => `Explorer: ${seen} of ${all} districts · ${prize} TIDE for each new one`,
    firstSteps: "Your first steps",
    step: {
      plot: "Buy your first plot",
      grow: "Build a home, plant a field or set up a company",
      city: "Help the city: fill an order or give to the bridge",
    },
    goal: "Your goal: grow from Settler to Builder, and help the city reach Terra Incognita.",
    today: "Today",
    order: (left: number, good: string, have: number) => `The city needs ${left.toLocaleString("en")} ${good}${have > 0 ? ` (you have ${have.toLocaleString("en")})` : ""}.`,
    quests: (n: number) => `${n} ${n === 1 ? "quest" : "quests"} of NICS AI waiting.`,
    project: (pct: number, can: boolean) => `The bridge is ${pct}% built.${can ? " You have materials it needs." : ""}`,
    ready: (n: number) => `${n} ${n === 1 ? "field is" : "fields are"} ready to harvest.`,
    allDone: "Nothing urgent today. Explore, build, or just enjoy the view.",
    open: "Open",
    close: "Close",
  },
};

export type ProjectStrings = typeof en;

/** English only for now; other languages fall back to English. */
const registry: Partial<Record<Language, ProjectStrings>> = { en };

export const projectStrings = (lang: Language): ProjectStrings => registry[lang] ?? en;
