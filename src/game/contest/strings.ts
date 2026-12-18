import type { Language } from "@/i18n/translations";

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

const en = {
  n,
  title: "Season Cup",
  short: "Season Cup",
  kicker: "Free to enter · top 3 win",
  headline: "The Season of Tides Cup",
  intro:
    "The first contest of AquaTerra. Play the season: farm, fish, dig for treasure, travel, buy and build land. Every finished season mission and every daily check-in is XP. When the season ends, the three residents with the most XP win TIDE and plots of land.",
  endsIn: (s: string) => `Ends in ${s}`,
  ended: "The season has ended. Winners are announced within 3 days.",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} plot${plots === 1 ? "" : "s"}`,
  place: (p: number) => (p === 1 ? "1st place" : p === 2 ? "2nd place" : "3rd place"),
  plotNote: (max: number) => `Prize plots: the winner picks any free land plot priced up to ${n(max)} TIDE.`,
  howTitle: "How to take part",
  how: [
    "Sign in and open the Season Pass. Do the daily check-in once: you are in.",
    "Finish season missions: harvests, catches, shore walks, digs, trips, plots bought, sales, museum sets, treasures.",
    "Check in every day: each check-in adds XP.",
    "Watch the leaderboard below. It is the same live list as on the Season Pass page.",
  ],
  rulesTitle: "Rules",
  rules: [
    "Entry is free. No purchase is needed to enter or to win.",
    "Score = season XP only. The Gold Pass and bought TIDE add no XP; every mission can be done with the 1,000 TIDE every new resident gets.",
    "Ties: the higher Career rank wins, then the resident who joined earlier.",
    "One account per person. Accounts of the AquaTerra team play but take no prize: it goes to the next resident. Bots and multi-accounts are disqualified.",
    "Prizes come from the AquaTerra Reserve within 3 days after the season ends. Prizes are in-game TIDE and plots; there is no cash alternative.",
    "Winners are announced in the AquaTerra news channel and on Threads.",
    "Google, Apple and Microsoft are not sponsors of this contest and are not involved in it.",
  ],
  leadersTitle: "Live leaderboard",
  noLeaders: "Nobody has checked in yet. Be the first.",
  xp: (x: number) => `${n(x)} XP`,
  you: (x: number) => `Your score: ${n(x)} XP`,
  toSeason: "Open the Season Pass",
  toMap: "Find land on the map",
  toWallet: "Get TIDE",
  plotsTitle: "Why land matters",
  plots:
    "Plots are the heart of the game. Two bought plots finish a season mission, every plot earns 1% of its price a day, and homes and farms on it lift your district in the weekly District Rating.",
};

export type ContestStrings = typeof en;
/** English only for now (decision 2026-11-22). */
const registry: Partial<Record<Language, ContestStrings>> = { en };
export const contestStrings = (lang: Language): ContestStrings => registry[lang] ?? en;
