import type { FoundersStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const de: FoundersStrings = {
  title: "Gründungsbürger",
  short: "Gründungsbürger",
  kicker: "100 Plätze · werden nie neu vergeben",
  headline: "Werde Gründungsbürger von AquaTerra World",
  intro:
    "AquaTerra World ist eine lebendige Simulationswelt, gebaut von einem kleinen unabhängigen Team, mit einer eigenen KI, NICS, die darin wächst. Nur 100 Menschen werden je ihre Gründungsbürger sein. Deine Nummer gehört dir für immer und wird nie wieder verkauft.",
  gets: (tide: number) => [
    "Ein nummerierter Platz, Nr. 1 bis Nr. 100, in der Reihenfolge der Zahlungseingänge",
    "Dein Name auf der Gedenkstele am Turm des Ersten Lichts",
    "Ein dauerhaftes Gründungsbürger-Abzeichen in deinem Profil",
    `${n(tide)} TIDE zum Losbauen, sofort gutgeschrieben`,
  ],
  honest: "Stele und Abzeichen werden gerade gefertigt und kommen bald ins Spiel. Dein Platz und seine Nummer sind dir ab dem Zahlungseingang sicher.",
  left: (l: number, s: number) => `${l} von ${s} Plätzen frei`,
  soldOut: "Alle 100 Plätze sind vergeben. Danke, Gründer.",
  mine: (k: number) => `Du bist Gründungsbürger Nr. ${k}. Danke, dass du diese Welt mit uns baust.`,
  payCard: (p: string) => `${p} mit Karte zahlen`,
  payCrypto: (p: string, c: string) => `${p} ${c} zahlen`,
  signIn: "Melde dich an, um einen Platz zu nehmen",
  waitingCrypto: "Dein Krypto-Auftrag ist in der Wallet offen: Schick den genauen Betrag dorthin, und der Platz gehört dir.",
  toWallet: "Wallet öffnen",
  storeNote: "Plätze werden auf der Website verkauft: Öffne aquaterra.aibyteconsult.com/founders in deinem Browser.",
  seatsTitle: "Die Stele",
  free: "frei",
  failed: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
};
