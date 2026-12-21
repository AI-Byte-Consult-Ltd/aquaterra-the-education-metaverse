import type { MuseumStrings } from "./strings";

export const de: MuseumStrings = {
  title: "Museum für digitale Kunst",
  short: "Museum",
  sign: "AQUATERRA · MUSEUM FÜR DIGITALE KUNST",
  intro:
    "Eine Halle aus Licht im Herzen von First Light City. Spaziere zwischen den NFT-Werken der AquaTerra-Sammlungen und finde deine eigenen Stücke an den Wänden.",
  enter: "Museum betreten",
  back: "Zurück in die Stadt",
  loading: "Die Säle öffnen sich…",
  loadingArt: (k: number, n: number) => `Die Werke werden aufgehängt · ${k} / ${n}`,
  works: (n: number) => `${n} Werke an den Wänden`,
  yours: (n: number) => (n ? `${n} davon gehören dir` : "Verknüpfe im Erbe-Hafen eine Wallet, um hier deine eigenen NFTs zu zeigen"),
  yourPiece: "Aus deiner Sammlung",
  help: {
    desktop: "WASD oder Pfeiltasten zum Gehen · Shift zum Laufen · ziehen zum Umsehen · Mausrad zum Zoomen · Werk anklicken zum Ansehen",
    touch: "Linker Stick zum Gehen · ziehen zum Umsehen · Werk antippen zum Ansehen",
  },
  vr: "VR starten",
  vrNone: "VR braucht einen Headset-Browser (Meta Quest und ähnliche)",
  quality: { high: "Leuchten an", low: "Leuchten aus" },
  view: "In der Halle ansehen",
  close: "Schließen",
  noWebgl: "Dieses Gerät kann keine 3D-Szenen anzeigen. Versuch einen neueren Browser oder ein anderes Gerät.",
  card: {
    collection: "Sammlung",
    chain: "Chain",
    token: "Token",
  },
  you: "Du",
};
