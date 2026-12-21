import { bg } from "./strings.bg";
import type { StartStrings } from "./strings";

export const it: StartStrings = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "Un mondo di simulazione vivo di oceani e isole, gestito insieme a NICS AI",
  loading: ["Sollevando le isole", "Riempiendo gli oceani", "Accendendo la città", "Svegliando NICS AI"],
  ready: "Mondo pronto",
  tipLabel: "Consiglio di NICS",
  tips: [
    "I lotti costieri possono avere un molo, e le barche ne hanno bisogno per attraccare.",
    "La Carovana Stellare passa dalla Porta delle Stelle tre volte al giorno e resta due ore.",
    "Ogni nuovo residente parte con 1.000 Tide.",
    "Le fattorie occupano lotti interi. Vendi il raccolto al Mercato cittadino.",
    "Terra Incognita attende sotto la nebbia a ovest. Il Ponte la apre.",
    "Ogni terra sale il proprio albero tecnologico, dall'Età della pietra a NICS.",
    "Le leggi vengono proposte e votate dai residenti nella Comunità.",
  ],
  continueAs: (name: string) => `Continua come ${name}`,
  continueHint: "Torna ai tuoi lotti",
  enter: "Entra nel mondo",
  start: "Inizia a giocare",
  startHint: "Gratis, senza registrazione · prima dai un'occhiata",
  signIn: "Vivo già qui",
  signInHint: "Accedi con il codice via email",
  switchAccount: "Cambia account",
  site: "Informazioni su AquaTerra",
};
