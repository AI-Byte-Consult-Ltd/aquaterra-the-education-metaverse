import type { Language } from "@/i18n/translations";

const en = {
  title: "Museum of Digital Art",
  short: "Museum",
  sign: "AQUATERRA · MUSEUM OF DIGITAL ART",
  intro:
    "A hall of light in the heart of First Light City. Walk among the NFT works of the AquaTerra collections, and find your own pieces on the walls.",
  enter: "Enter the museum",
  back: "Back to the city",
  loading: "Opening the halls…",
  loadingArt: (k: number, n: number) => `Hanging the works · ${k} / ${n}`,
  works: (n: number) => `${n} works on the walls`,
  yours: (n: number) => (n ? `${n} of them yours` : "Link a wallet in Heritage to show your own NFTs here"),
  yourPiece: "From your collection",
  help: {
    desktop: "WASD or arrows to walk · Shift to run · drag to look · wheel to zoom · click a work to see it",
    touch: "Left stick to walk · drag to look · tap a work to see it",
  },
  vr: "Enter VR",
  vrNone: "VR needs a headset browser (Meta Quest and similar)",
  quality: { high: "Glow on", low: "Glow off" },
  view: "View in the hall",
  close: "Close",
  noWebgl: "This device cannot show 3D scenes. Try a newer browser or another device.",
  card: {
    collection: "Collection",
    chain: "Chain",
    token: "Token",
  },
  you: "You",
};

export type MuseumStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, MuseumStrings>> = { en };
export const museumStrings = (lang: Language): MuseumStrings => registry[lang] ?? en;
