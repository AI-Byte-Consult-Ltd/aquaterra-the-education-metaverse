import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} T ${h} Std.` : h ? `${h} Std. ${m} Min.` : `${m} Min.`;
};

export const de: GarageStrings = {
  n,
  span,
  title: "Garage & Routen",
  short: "Garage & Routen",
  intro:
    "Deine eigenen Räder, Segel und Flügel. Bring Waren aus deinem Lager in andere Bezirke und verkaufe sie dort mit einem Aufschlag für die Entfernung, oder melde dich zum heutigen Rennen an und hol dir den Preistopf.",
  tabs: { garage: "Garage", routes: "Handelsrouten", race: "Rennen" } as Record<string, string>,
  vehicle: { scooter: "Roller", car: "Sportwagen", truck: "Lkw", yacht: "Jacht", jet: "Privatjet", sleigh: "Schlitten" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v: number) => `${n(v)} Felder/Std.`,
  hold: (v: number) => `Laderaum ${n(v)} Einheiten`,
  noRace: "keine Rennen",
  buy: (p: number) => `Kaufen · ${n(p)} TIDE`,
  owned: "In deiner Garage",
  routesIntro: (base: number, per: number, max: number, wanted: number) =>
    `Lade Waren aus deinem Lager und fahr sie von deinem Standort in einen anderen Bezirk. Dort verkaufen sie sich zum Reservepreis +${base}%, plus 1% alle ${per} Felder (bis +${max}%), und +${wanted}% mehr für Waren, die der Bezirk heute sucht.`,
  from: (d: string) => `Von ${d}`,
  needVehicle: "Kauf zuerst ein Fahrzeug in der Garage.",
  emptyStore: "Dein Lager ist leer. Ernte eine Farm oder bring einen Fang vom Meer ein.",
  pickVehicle: "Fahrzeug",
  pickGood: "Waren",
  pickUnits: "Einheiten",
  pickTo: "Ziel",
  wanted: "heute gesucht",
  premium: (p: number) => `+${p}%`,
  estimate: (v: number, h: number) => `≈ ${v.toFixed(2)} TIDE bei Ankunft · ${h.toFixed(1)} Std.`,
  go: "Losschicken",
  runs: "Unterwegs",
  arrives: (s: string) => `kommt an in ${s}`,
  arrived: "angekommen",
  sold: (v: number) => `für ${n(v)} TIDE verkauft`,
  unload: "Entladen & verkaufen",
  today: (k: number, max: number) => `${k}/${max} Fahrten heute`,
  earned: (v: number) => `Mit Routen verdient: ${n(v)} TIDE`,
  raceIntro: (fee: number, bonus: number) =>
    `Ein Rennen am Tag. Melde eines deiner Fahrzeuge für ${n(fee)} TIDE an; das Rennen läuft zum Tagesende (UTC). Tempo zählt, Glück auch. Preise: 60% / 25% / 15% des Topfs, und die Reserve legt ${n(bonus)} TIDE für den Sieger drauf.`,
  pool: (v: number) => `Preistopf: ${n(v)} TIDE`,
  startsIn: (s: string) => `Rennen in ${s}`,
  enter: (k: string) => `Mit ${k} anmelden`,
  entered: (k: string) => `Du fährst mit: ${k}`,
  runners: "In der Startaufstellung",
  noRunners: "Noch hat sich niemand angemeldet. Sei der Erste.",
  last: (d: string) => `Letztes Rennen · ${d}`,
  won: (v: number) => `Bei Rennen gewonnen: ${n(v)} TIDE`,
  signIn: "Melde dich an, um zu fahren",
  toast: {
    bought: "Fahrzeug in deiner Garage.",
    started: (h: number) => `Unterwegs · ${h.toFixed(1)} Std.`,
    delivered: (k: number, v: number) => `${k} ${k === 1 ? "Lieferung" : "Lieferungen"} für ${n(v)} TIDE verkauft`,
    entered: "Du stehst in der Startaufstellung. Viel Glück!",
  },
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Nicht gefunden.",
    owned: "Das hast du schon.",
    insufficient: "Nicht genug freie TIDE.",
    no_vehicle: "Du brauchst zuerst dieses Fahrzeug.",
    busy: "Dieses Fahrzeug ist unterwegs.",
    limit: "Heute keine Fahrten mehr.",
    units: "Wie viele Einheiten?",
    hold: "Das passt nicht in den Laderaum.",
    nothing: "Nicht genug Waren in deinem Lager.",
    not_ready: "Noch ist nichts angekommen.",
    no_race: "Jets fahren keine Rennen.",
    entered: "Du bist schon im heutigen Rennen.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<GarageError, string>,
};
