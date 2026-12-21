import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const de: StorageStrings = {
  n,
  tab: "Lagerhaus",
  intro: (free: number, fee: number, wh: number) =>
    `Dein Lager fasst ${n(free)} Einheiten kostenlos. Darüber verlangt die Stadt Miete: ${fee} TIDE am Tag für je 1,000 Einheiten über deinem Platz. Jedes Lagerhaus fügt ${n(wh)} Einheiten hinzu. Verkaufe, verschiffe oder verbaue, was du nicht brauchst.`,
  used: (u: number, s: number) => `${n(u)} / ${n(s)} Einheiten`,
  rent: (r: number) => (r > 0 ? `Miete jetzt: ${n(r)} TIDE am Tag` : "Keine Miete: alles passt"),
  over: (u: number) => `${n(u)} Einheiten über deinem Platz`,
  warehouses: (k: number, max: number) => `Lagerhäuser: ${k} / ${max}`,
  build: (p: number) => `Lagerhaus bauen · ${n(p)} TIDE`,
  paid: (t: number, g: number) => `Bisher gezahlte Miete: ${n(t)} TIDE${g > 0 ? ` + Waren im Wert von ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "Wenn freie TIDE die Miete nicht decken, zahlen Waren aus deinem größten Bestand den Rest (sie gehen ins Staatslager).",
  goods: "In deinem Lager",
  empty: "Dein Lager ist leer.",
  signIn: "Melde dich an, um dein Lager zu sehen",
  built: "Lagerhaus gebaut: mehr Platz.",
  errors: {
    session: "Bitte melde dich erneut an.",
    limit: "Du hast die maximal erlaubten Lagerhäuser.",
    insufficient: "Nicht genug freie TIDE.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<StorageError, string>,
};
