import type { Language } from "@/i18n/translations";
import type { FreightError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "City Freight",
  short: "Freight",
  intro:
    "Bulk cargo across the world. Every day the districts post freight contracts: they need a load of one good and pay over the Reserve price. Ship from a district where you run a company or a farm. Trains and ferries are cheap but need a station or a harbour at both ends, so works beside the rails and the docks win.",
  tabs: { contracts: "Contracts", shipments: "Shipments" } as Record<string, string>,
  mode: { truck: "Truck", train: "Freight train", ferry: "Cargo ferry" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} tiles/h · ${rate}% of value per 100 tiles · up to ${n(max)} units`,
  needs: { truck: "roads, same land", train: "station at both ends", ferry: "harbour at both ends" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `New contracts in ${s}`,
  moved: (u: number) => `${n(u)} units moved this week`,
  ship: "Ship",
  from: "From",
  by: "By",
  units: "Units",
  noOrigin: "You ship from districts where you run a company or a farm. Set one up in Industry or Farms first.",
  noRoute: "No line from here: no shared land, station or harbour.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE on delivery · fee ${n(fee)} TIDE · ${h.toFixed(1)} h`,
  have: (u: number) => `you have ${n(u)}`,
  full: "Full",
  today: (k: number, max: number) => `${k}/${max} shipments today`,
  hubShare: (p: number) => `${p}% of a train or ferry fee goes to the owner of the station or harbour you ship from.`,
  shipments: "Your shipments",
  none: "No shipments yet.",
  arrives: (s: string) => `arrives in ${s}`,
  arrived: "arrived",
  paid: (v: number) => `paid ${n(v)} TIDE`,
  unload: "Unload & get paid",
  earned: (v: number) => `Freight profit: ${n(v)} TIDE`,
  signIn: "Sign in to ship",
  toast: {
    sent: (h: number, fee: number) => `On the way · ${h.toFixed(1)} h · fee ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `${k} shipment${k === 1 ? "" : "s"} delivered · ${n(v)} TIDE`,
  },
  errors: {
    session: "Please sign in again.",
    not_found: "That contract is gone.",
    mode: "That line does not run between these districts.",
    origin: "Pick a district where you run a company or a farm.",
    limit: "No more shipments today.",
    units: "How many units?",
    too_big: "Too big for one load of this kind.",
    full: "The contract does not need that many.",
    insufficient: "Not enough free TIDE for the fee.",
    nothing: "Not enough goods in your storehouse.",
    not_ready: "Nothing has arrived yet.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<FreightError, string>,
};

export type FreightStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, FreightStrings>> = { en };
export const freightStrings = (lang: Language): FreightStrings => registry[lang] ?? en;
