import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const de: EstateStrings = {
  n,
  title: "Anwesen & Stufen",
  short: "Anwesen",
  intro: (pct: number, max: number) =>
    `Bring deine Gebäude voran, Stufe für Stufe. Jede Stufe fügt dem Tageseinkommen eines Cottages oder Wolkenkratzers +${pct}% hinzu, bis Stufe ${max}. Wachsende Bezirke zahlen auch: Gebäude in einer Kleinstadt, Stadt oder Metropole bringen mehr. Füll deinen Bezirk mit Häusern und Firmen, und alle dort profitieren.`,
  levelName: ["Standard", "Renoviert", "Komfort", "Premium", "Luxus", "Ikonisch"],
  districtName: ["Grenzland", "Siedlung", "Kleinstadt", "Stadt", "Metropole"],
  kind: { cottage: "Cottage", tower: "Wolkenkratzer" } as Record<string, string>,
  floors: (f: number) => `${f} Etagen`,
  perDay: (v: number) => `${v.toFixed(1)} TIDE am Tag`,
  base: (v: number) => `Basis ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v: number) => `${n(v)} TIDE warten`,
  up: (p: number) => `Stufe hoch · ${n(p)} TIDE`,
  mats: (need: number, have: number, depot: number | null) =>
    `+ ${n(need)} Baumaterialien${have > 0 ? ` (du hast ${n(have)})` : ""}${depot && need > have ? `, der Rest aus dem Depot zu je ${depot.toFixed(2)}` : ""}`,
  max: "Höchste Stufe",
  notReady: "Wird noch gebaut",
  none: "Du hast noch keine fertigen Gebäude. Bau zuerst ein Cottage oder einen Wolkenkratzer auf deinem Grundstück.",
  districts: "Bezirke mit Bonus",
  noDistricts: "Noch ist kein Bezirk eine Kleinstadt. Häuser und Firmen lassen einen Bezirk wachsen.",
  bonusTable: (t: number, c: number, m: number) => `Kleinstadt +${t}% · Stadt +${c}% · Metropole +${m}%`,
  score: (s: number) => `Punkte ${n(s)}`,
  signIn: "Melde dich an, um deine Anwesen zu sehen",
  toast: { up: (l: string) => `Jetzt ${l}!` },
  errors: {
    session: "Bitte melde dich erneut an.",
    not_owner: "Das ist nicht dein Grundstück.",
    no_building: "Dort steht kein Gebäude.",
    building: "Warte, bis es fertig ist.",
    max_level: "Schon höchste Stufe.",
    insufficient: "Nicht genug freie TIDE.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<EstateError, string>,
};
