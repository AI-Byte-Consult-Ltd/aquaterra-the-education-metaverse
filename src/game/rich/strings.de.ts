import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const de: RichStrings = {
  tide,
  title: "Reichste Bewohner",
  intro:
    "Alle Bewohner von AquaTerra World, nach Nettovermögen in Tide geordnet. Live aus dem Hauptbuch der Stadt: Hier ist nichts geschätzt.",
  formula: "Nettovermögen = TIDE in der Wallet + Land zum gezahlten Preis + in Gebäude investiertes Geld + gekaufter Verkehr (Bahnhöfe, Häfen, Flughäfen, Straßen) + Bankguthaben − offene Bankschulden.",
  rank: "#",
  resident: "Bewohner",
  worth: "Nettovermögen",
  tide_: "TIDE",
  land: "Land",
  buildings: "Gebäude",
  bank: "Bank",
  unnamed: "Bewohner ohne Namen",
  founder: "Gründer",
  plots: (k: number) => `${n(k)} ${k === 1 ? "Grundstück" : "Grundstücke"}`,
  houses: (k: number) => `${n(k)} gebaut`,
  debt: (v: number) => `Schulden ${tide(v)}`,
  transport: (v: number, n: number) => `Verkehr ${tide(v)} · ${n} ${n === 1 ? "Linie" : "Linien"}`,
  deposit: (v: number) => `Guthaben ${tide(v)}`,
  total: (k: number) => `${n(k)} ${k === 1 ? "Bewohner" : "Bewohner"} mit Besitz`,
  updated: (at: string) => `Aktualisiert ${new Date(at).toLocaleString("de", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Noch besitzt niemand etwas. Sei der Erste.",
  error: "Das Hauptbuch antwortet gerade nicht. Versuch es in einer Minute erneut.",
  retry: "Erneut versuchen",
  join: "Bewohner werden",
  join2: "Registriere dich mit deiner E-Mail, erhalte 1,000 TIDE und kaufe dein erstes Grundstück.",
  world: "Welt öffnen",
  back: "Zurück zur Welt",
};
