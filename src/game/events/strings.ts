import type { Language } from "@/i18n/translations";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  span,
  title: "Market News",
  short: "Market News",
  intro:
    "The world is alive and so are its prices. Droughts, storms, ore strikes and building booms move the Reserve price of the goods they touch, for a day or three. Everything follows: selling to the Reserve, trade routes, freight contracts, the Builder Depot. Sell into a spike, hold through a slump.",
  now: "Happening now",
  quiet: "A quiet day on the markets. A new event can start at the turn of the day.",
  past: "Recently",
  ends: (s: string) => `ends in ${s}`,
  nextDay: (s: string) => `Next news in ${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Prices now",
  failed: "No connection to the city. Please try again.",
  kind: {
    drought: { emoji: "🌵", title: "Drought", text: "Dry fields across the south: fruit, vegetables and grain are scarce." },
    bumper: { emoji: "🌾", title: "Bumper harvest", text: "Barns are overflowing: fruit, vegetables and grain are cheap." },
    stormsea: { emoji: "🌊", title: "Storm keeps the boats in port", text: "Rough seas: fish, mussels and shrimp are rare at the docks." },
    calmsea: { emoji: "🐟", title: "Calm seas, full nets", text: "A long calm and big catches: seafood is cheap." },
    boom: { emoji: "🏗️", title: "Construction boom", text: "Cranes everywhere: bricks, concrete, steel, glass and building materials are in demand." },
    orestrike: { emoji: "⛏️", title: "Ore strike", text: "A rich new vein in the hills: iron, copper and stone are plentiful." },
    goldrush: { emoji: "🪙", title: "Gold rush", text: "Everyone wants gold today." },
    oilglut: { emoji: "🛢️", title: "Oil glut", text: "Tanks are full: oil is cheap." },
    festival: { emoji: "🌷", title: "Flower festival", text: "The city decorates every street: flowers sell high." },
    frost: { emoji: "❄️", title: "Frost on the plantations", text: "A cold night hit tea and coffee." },
    techfair: { emoji: "🤖", title: "Tech fair", text: "Crafted goods are the talk of the city." },
    timber: { emoji: "🪵", title: "Timber glut", text: "Too much wood, clay and sand on the market." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};

export type NewsStrings = typeof en;
const registry: Partial<Record<Language, NewsStrings>> = { en };
export const newsStrings = (lang: Language): NewsStrings => registry[lang] ?? en;
