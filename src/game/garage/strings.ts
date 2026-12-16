import type { Language } from "@/i18n/translations";
import type { GarageError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "Garage & Routes",
  short: "Garage & Routes",
  intro:
    "Your own wheels, sails and wings. Carry goods from your storehouse to other districts and sell them there with a premium for distance, or enter today's race and take the prize pool.",
  tabs: { garage: "Garage", routes: "Trade routes", race: "Race" } as Record<string, string>,
  vehicle: { scooter: "Scooter", car: "Sports car", truck: "Truck", yacht: "Yacht", jet: "Private jet" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️" } as Record<string, string>,
  speed: (v: number) => `${n(v)} tiles/h`,
  hold: (v: number) => `hold ${n(v)} units`,
  noRace: "no races",
  buy: (p: number) => `Buy · ${n(p)} TIDE`,
  owned: "In your garage",
  routesIntro: (base: number, per: number, max: number, wanted: number) =>
    `Load goods from your storehouse and drive them from where you stand to another district. They sell there for the Reserve price +${base}%, plus 1% every ${per} tiles (up to +${max}%), and +${wanted}% more for goods the district wants today.`,
  from: (d: string) => `From ${d}`,
  needVehicle: "Buy a vehicle in the garage first.",
  emptyStore: "Your storehouse is empty. Harvest a farm or bring in a haul at sea.",
  pickVehicle: "Vehicle",
  pickGood: "Goods",
  pickUnits: "Units",
  pickTo: "Destination",
  wanted: "wanted today",
  premium: (p: number) => `+${p}%`,
  estimate: (v: number, h: number) => `≈ ${v.toFixed(2)} TIDE on arrival · ${h.toFixed(1)} h`,
  go: "Send",
  runs: "On the road",
  arrives: (s: string) => `arrives in ${s}`,
  arrived: "arrived",
  sold: (v: number) => `sold for ${n(v)} TIDE`,
  unload: "Unload & sell",
  today: (k: number, max: number) => `${k}/${max} trips today`,
  earned: (v: number) => `Earned on routes: ${n(v)} TIDE`,
  raceIntro: (fee: number, bonus: number) =>
    `One race a day. Enter one of your vehicles for ${n(fee)} TIDE; the race runs when the day ends (UTC). Speed counts, luck too. Prizes: 60% / 25% / 15% of the pool, and the Reserve adds ${n(bonus)} TIDE for the winner.`,
  pool: (v: number) => `Prize pool: ${n(v)} TIDE`,
  startsIn: (s: string) => `Race in ${s}`,
  enter: (k: string) => `Enter with ${k}`,
  entered: (k: string) => `You race with your ${k}`,
  runners: "On the grid",
  noRunners: "Nobody has entered yet. Be the first.",
  last: (d: string) => `Last race · ${d}`,
  won: (v: number) => `Won in races: ${n(v)} TIDE`,
  signIn: "Sign in to drive",
  toast: {
    bought: "Vehicle in your garage.",
    started: (h: number) => `On the road · ${h.toFixed(1)} h`,
    delivered: (k: number, v: number) => `${k} delivery${k === 1 ? "" : "s"} sold for ${n(v)} TIDE`,
    entered: "You are on the grid. Good luck!",
  },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    owned: "You already have it.",
    insufficient: "Not enough free TIDE.",
    no_vehicle: "You need that vehicle first.",
    busy: "That vehicle is on the road.",
    limit: "No more trips today.",
    units: "How many units?",
    hold: "That does not fit in the hold.",
    nothing: "Not enough goods in your storehouse.",
    not_ready: "Nothing has arrived yet.",
    no_race: "Jets do not race.",
    entered: "You are already in today's race.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<GarageError, string>,
};

export type GarageStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, GarageStrings>> = { en };
export const garageStrings = (lang: Language): GarageStrings => registry[lang] ?? en;
