import { bg } from "./strings.bg";
import type { MuseumStrings } from "./strings";

export const it: MuseumStrings = {
  title: "Museo di Arte Digitale",
  short: "Museo",
  sign: "AQUATERRA · MUSEO DI ARTE DIGITALE",
  intro:
    "Una sala di luce nel cuore di First Light City. Cammina tra le opere NFT delle collezioni AquaTerra e trova i tuoi pezzi sulle pareti.",
  enter: "Entra nel museo",
  back: "Torna in città",
  loading: "Apertura delle sale…",
  loadingArt: (k: number, n: number) => `Allestimento delle opere · ${k} / ${n}`,
  works: (n: number) => `${n} opere alle pareti`,
  yours: (n: number) => (n ? `${n} sono tue` : "Collega un wallet in Patrimonio per mostrare qui i tuoi NFT"),
  yourPiece: "Dalla tua collezione",
  help: {
    desktop: "WASD o frecce per camminare · Shift per correre · trascina per guardare · rotella per lo zoom · clicca un'opera per vederla",
    touch: "Stick sinistro per camminare · trascina per guardare · tocca un'opera per vederla",
  },
  vr: "Entra in VR",
  vrNone: "La VR richiede il browser di un visore (Meta Quest e simili)",
  quality: { high: "Bagliore attivo", low: "Bagliore disattivo" },
  view: "Guarda nella sala",
  close: "Chiudi",
  noWebgl: "Questo dispositivo non può mostrare scene 3D. Prova un browser più recente o un altro dispositivo.",
  card: {
    collection: "Collezione",
    chain: "Blockchain",
    token: "Token",
  },
  you: "Tu",
};
