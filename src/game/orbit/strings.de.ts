import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const de: OrbitStrings = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "Zurück zur Welt",
  intro:
    "Über AquaTerra dreht sich das Sonnensystem. Seine Planeten, Monde und Asteroiden bergen 10,000 Schürfrechte: die Milky Way Marvels. Hol dein Schürfrecht über den Erbe-Hafen nach Hause und baue jeden Tag seinen Rohstoff ab. Die AquaTerra-Reserve kauft, was du abbaust, für Tide.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} Schürfrechte · ${n(owned)} heimgeholt · ${n(miners)} ${miners === 1 ? "Schürfer" : "Schürfer"}`,
  notLoaded: "Die Himmelskarten werden noch aus den NFT-Daten gezeichnet. Komm in ein paar Minuten wieder.",
  tapHint: "Tippe auf einen Planeten, um seine Monde und Schürfrechte zu sehen.",
  sun: "Sonne",
  belt: "Asteroidengürtel",
  outer: "Äußeres Sonnensystem",
  bodies: (k: number) => `${n(k)} ${k === 1 ? "Himmelskörper" : "Himmelskörper"}`,
  claims: (k: number) => `${n(k)} ${k === 1 ? "Schürfrecht" : "Schürfrechte"}`,
  home: (k: number) => `${n(k)} daheim`,
  rarity: (r: number) => ["", "Gewöhnlich", "Ungewöhnlich", "Selten", "Episch", "Legendär", "Mythisch"][r] ?? "",
  free: "Noch auf der Chain",
  yours: "Deins",
  resources: "Rohstoffe",
  perUnit: (p: number) => `${p} TIDE pro Einheit`,
  bring: "Schürfrecht heimholen",
  bringNote: "Du besitzt ein Milky-Way-Marvels-NFT? Verknüpfe deine Wallet im Erbe-Hafen und tausche es: Es wird hier zum selben Schürfrecht.",
  mine: "Meine Schürfrechte",
  mineAll: "Alle Schürfrechte abbauen",
  minedToday: "Heute abgebaut",
  perDay: (u: number, res: string) => `${n(u)} ${res} am Tag`,
  noClaims: "Du hast noch keine Schürfrechte.",
  hold: "Mein Laderaum",
  holdEmpty: "Der Laderaum ist leer. Baue deine Schürfrechte ab, um ihn zu füllen.",
  sell: "Verkaufen",
  worth: (v: number) => `Wert ${tide(v)}`,
  mined: (k: number) => `${n(k)} ${k === 1 ? "Schürfrecht" : "Schürfrechte"} abgebaut. Die Rohstoffe sind in deinem Laderaum.`,
  sold: (units: number, res: string, t: number, tax: number) => `${n(units)} ${res} für ${tide(t)} verkauft. ${tax}% Einkommensteuer gehen an die Staatskasse.`,
  resets: (iso: string) => `Nächster Abbau in ${hoursTo(iso)}`,
  history: "Letzte Aktivität",
  logMine: (u: number, res: string) => `${n(u)} ${res} abgebaut`,
  logSell: (u: number, res: string, t: number) => `${n(u)} ${res} für ${tide(t)} verkauft`,
  signIn: "Melde dich an, um deine Schürfrechte zu sehen und abzubauen.",
  soon: "Als Nächstes: Expeditionen vom Raumhafen.",
  close: "Schließen",
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Dieser Himmelskörper ist nicht auf den Karten.",
    mined_today: "Alle deine Schürfrechte sind heute abgebaut. Komm morgen wieder.",
    no_claims: "Du hast noch keine Schürfrechte. Hol eines über den Erbe-Hafen heim.",
    nothing: "Nichts von diesem Rohstoff in deinem Laderaum.",
    units: "So viele Einheiten hast du nicht.",
    too_little: "Zu wenig zum Verkaufen: Es ergäbe keine ganze TIDE.",
    action: "Etwas ist schiefgelaufen.",
    network: "Verbindungsproblem. Prüfe dein Internet und versuch es erneut.",
  },
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} Std. ${m} Min.` : `${m} Min.`;
};
