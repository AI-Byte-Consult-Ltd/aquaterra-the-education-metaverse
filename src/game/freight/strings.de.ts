import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} T ${h} Std.` : h ? `${h} Std. ${m} Min.` : `${m} Min.`;
};

export const de: FreightStrings = {
  n,
  span,
  title: "Stadtfracht",
  short: "Fracht",
  intro:
    "Massengut quer durch die Welt. Jeden Tag schreiben die Bezirke Frachtverträge aus: Sie brauchen eine Ladung einer Ware und zahlen über dem Reservepreis. Verschiffe aus einem Bezirk, in dem du eine Firma oder Farm betreibst. Züge und Fähren sind günstig, brauchen aber an beiden Enden einen Bahnhof oder Hafen, also gewinnen Betriebe an Schienen und Docks.",
  tabs: { contracts: "Verträge", shipments: "Sendungen" } as Record<string, string>,
  mode: { truck: "Lkw", train: "Güterzug", ferry: "Frachtfähre" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} Felder/Std. · ${rate}% des Werts pro 100 Felder · bis ${n(max)} Einheiten`,
  needs: { truck: "Straßen, dasselbe Land", train: "Bahnhof an beiden Enden", ferry: "Hafen an beiden Enden" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `Neue Verträge in ${s}`,
  moved: (u: number) => `${n(u)} Einheiten diese Woche bewegt`,
  ship: "Verschiffen",
  from: "Von",
  by: "Mit",
  units: "Einheiten",
  noOrigin: "Du verschiffst aus Bezirken, in denen du eine Firma oder Farm betreibst. Gründe zuerst eine in Industrie oder Farmen.",
  noRoute: "Keine Verbindung von hier: kein gemeinsames Land, kein Bahnhof oder Hafen.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE bei Lieferung · Gebühr ${n(fee)} TIDE · ${h.toFixed(1)} Std.`,
  have: (u: number) => `du hast ${n(u)}`,
  full: "Voll",
  today: (k: number, max: number) => `${k}/${max} Sendungen heute`,
  hubShare: (p: number) => `${p}% einer Zug- oder Fährgebühr gehen an den Besitzer des Bahnhofs oder Hafens, von dem du verschiffst.`,
  shipments: "Deine Sendungen",
  none: "Noch keine Sendungen.",
  arrives: (s: string) => `kommt an in ${s}`,
  arrived: "angekommen",
  paid: (v: number) => `${n(v)} TIDE bezahlt`,
  unload: "Entladen & kassieren",
  earned: (v: number) => `Frachtgewinn: ${n(v)} TIDE`,
  signIn: "Melde dich an, um zu verschiffen",
  toast: {
    sent: (h: number, fee: number) => `Unterwegs · ${h.toFixed(1)} Std. · Gebühr ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `${k} ${k === 1 ? "Sendung" : "Sendungen"} geliefert · ${n(v)} TIDE`,
  },
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Dieser Vertrag ist weg.",
    mode: "Diese Linie fährt nicht zwischen diesen Bezirken.",
    origin: "Wähle einen Bezirk, in dem du eine Firma oder Farm betreibst.",
    limit: "Heute keine Sendungen mehr.",
    units: "Wie viele Einheiten?",
    too_big: "Zu groß für eine Ladung dieser Art.",
    full: "Der Vertrag braucht nicht so viele.",
    insufficient: "Nicht genug freie TIDE für die Gebühr.",
    nothing: "Nicht genug Waren in deinem Lager.",
    not_ready: "Noch ist nichts angekommen.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<FreightError, string>,
};
