import type { CropGroup, FarmError } from "./api";
import type { FarmStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const cents = (v: number) => (Math.floor(v * 100 + 1e-6) / 100).toFixed(2);
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 })} TIDE`;

function left(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const mins = Math.ceil(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} Std. ${m} Min.` : `${m} Min.`;
}

/** Name with icon of any good in the storehouse: crops, materials and Orbit goods (sky + resource). */
export function goodName(t: { crops: Record<string, string>; icons: Record<string, string> }, k: string) {
  if (!t.crops[k] && k.startsWith("sky")) return `🛰️ ${k.slice(3, 4).toUpperCase()}${k.slice(4)} (Orbit)`;
  return `${t.icons[k] ?? ""} ${t.crops[k] ?? k}`;
}

export const de: FarmStrings = {
  n,
  tide,
  price,
  title: "Farmen",
  short: "Farmen",
  backToWorld: "Zurück zur Welt",
  intro:
    "Mach aus deinem Land ein Feld oder aus deinem Wassergrundstück eine Meeresfarm für Muscheln, Garnelen und Fisch. Eine Ernte bedeckt das ganze Grundstück: Kauf das Saatgut, warte, während es wächst, und ernte es in deine Scheune. Verkaufe die Ernte an andere Bewohner auf dem Stadtmarkt oder an die AquaTerra-Reserve zu ihrem Basispreis.",
  stats: (fields: number, farmers: number) => `${n(fields)} ${fields === 1 ? "Feld wächst" : "Felder wachsen"} · ${n(farmers)} ${farmers === 1 ? "Landwirt" : "Landwirte"}`,
  signIn: "Melde dich an, um dein Land zu bewirtschaften.",
  crops: {
    rose: "Rosen", tulip: "Tulpen", sunflower: "Sonnenblumen", lavender: "Lavendel",
    strawberry: "Erdbeeren", grape: "Trauben", apple: "Äpfel", orange: "Orangen",
    carrot: "Karotten", potato: "Kartoffeln", tomato: "Tomaten", pumpkin: "Kürbisse",
    pine: "Tannenbaum", wheat: "Weizen", rice: "Reis", tea: "Tee", coffee: "Kaffee", mussel: "Muscheln", shrimp: "Garnelen", fish: "Fisch",
    saffron: "Safran", truffle: "Trüffel", vanilla: "Vanille", pearl: "Perlen", kelp: "Seetang", sushi: "Sushi", soap: "Meerseife",
    wood: "Holz", clay: "Lehm", stone: "Stein", sand: "Sand", iron: "Eisenerz", copper: "Kupfererz", gold: "Gold", oil: "Rohöl",
    bricks: "Ziegel", steel: "Stahl", glass: "Glas", concrete: "Beton", materials: "Baumaterialien",
    furniture: "Möbel", tools: "Werkzeuge", engine: "Motor", appliances: "Haushaltsgeräte", car: "Auto", boat: "Boot",
    seapod: "Sea-Pod-Bausatz", satellite: "Satellit", nicscore: "NICS-Core-Chip",
  } as Record<string, string>,
  icons: {
    rose: "🌹", tulip: "🌷", sunflower: "🌻", lavender: "💜", strawberry: "🍓", grape: "🍇", apple: "🍎", orange: "🍊",
    carrot: "🥕", potato: "🥔", tomato: "🍅", pumpkin: "🎃", wheat: "🌾", pine: "🎄", rice: "🍚", tea: "🍵", coffee: "☕️", mussel: "🦪", shrimp: "🦐", fish: "🐟",
    saffron: "🌸", truffle: "🍄", vanilla: "🌼", pearl: "⚪", kelp: "🌿", sushi: "🍣", soap: "🧼",
    wood: "🪵", clay: "🟫", stone: "🪨", sand: "⏳", iron: "⛏️", copper: "🟠", gold: "🥇", oil: "🛢️",
    bricks: "🧱", steel: "🔩", glass: "🪟", concrete: "🏗️", materials: "📦",
    furniture: "🪑", tools: "🛠️", engine: "⚙️", appliances: "📺", car: "🚗", boat: "🚤", seapod: "🫧", satellite: "🛰️", nicscore: "💠",
  } as Record<string, string>,
  groups: { flowers: "Blumen", fruit: "Obst", vegetables: "Gemüse", grain: "Getreide", plantation: "Plantagen", sea: "Meeresfarm",
    raw: "Rohstoffe", material: "Baumaterialien", orbit: "Aus dem Orbit", crafted: "Hergestellte Waren" },
  hours: (h: number) => (h >= 24 && h % 24 === 0 ? `${h / 24} ${h === 24 ? "Tag" : "Tage"}` : `${h} Std.`),
  myFields: "Meine Felder",
  noPlots: "Du hast noch kein Land. Kauf zuerst ein Grundstück in der Welt.",
  blockLand: "Hier steht ein Betrieb: Nichts wächst.",
  blockWorks: "Hier arbeitet eine Firma. Bau sie in der Industrie ab, um dieses Land zu bewirtschaften.",
  sections: { farm: "Ernte", industry: "Rohstoffe und Materialien", craft: "Hergestellt", orbit: "Orbit" } as Record<string, string>,
  blockBuilding: "Du hast hier ein Haus gebaut. Reiß es im Grundstücksfenster ab, um dieses Land zu bewirtschaften.",
  empty: "Bereit zum Pflanzen",
  choose: "Wähle eine Ernte",
  growing: (crop: string, units: number, iso: string) => `${crop}: ${n(units)} reif in ${left(iso)}`,
  ripe: (crop: string, units: number, wilts: string) => `${crop}: ${n(units)} reif! Ernte innerhalb von ${left(wilts)}, sonst welkt die Hälfte.`,
  wilted: (crop: string) => `${crop}: verwelkt, die Hälfte ist übrig`,
  harvest: "Ernten",
  harvestAll: "Alles Reife ernten",
  dig: "Ausgraben",
  digConfirm: "Das Saatgut geht verloren. Nochmal tippen",
  planted: (seed: number) => `Gepflanzt. Das Saatgut hat ${tide(seed)} gekostet.`,
  harvested: (fields: number, units: number) => `${n(fields)} ${fields === 1 ? "Feld" : "Felder"} geerntet: ${n(units)} Einheiten in die Scheune.`,
  share: "Teilen",
  shareText: "Schau dir meine Farm in AquaTerra World an: Ich habe gerade geerntet. Komm und bau nebenan an!",
  destroyed: (k: number) => `${n(k)} ${k === 1 ? "Feld wurde überbaut und ging" : "Felder wurden überbaut und gingen"} verloren.`,
  barn: "Scheune",
  barnEmpty: "Die Scheune ist leer. Ernte ein Feld oder kauf auf dem Markt.",
  reserve: "An die Reserve verkaufen",
  reserveNote: (cap: number, today: number, tax: number) =>
    `Die Reserve kauft zu ihrem Basispreis, bis zu ${tide(cap)} am Tag (heute ${tide(today)}). ${tax}% Einkommensteuer gehen an die Staatskasse.`,
  sold: (units: number, crop: string, t: number, carry: number) =>
    `${n(units)} ${crop} für ${tide(t)} an die Reserve verkauft.` + (carry > 0 ? ` ${cents(carry)} TIDE bleiben auf deinem Reserveguthaben.` : ""),
  worth: (v: number) => `Die Reserve zahlt ${cents(v)} TIDE`,
  credit: (c: number) => `Reserveguthaben: ${cents(c)} TIDE. Kleine Verkäufe summieren sich hier und werden ausgezahlt, sobald sie eine ganze TIDE ergeben.`,
  market: "Auf dem Markt verkaufen",
  marketMoved: "Stadtmarkt",
  marketMovedNote: "Ernte, Rohstoffe und hergestellte Waren: Jedes Orderbuch hat jetzt seine eigene Seite.",
  marketNote: (tax: number) => `Bewohner handeln miteinander zu eigenen Preisen. Aufträge treffen sich zum Preis des Auftrags, der zuerst da war. Der Verkäufer zahlt ${tax}% Steuer an die Staatskasse.`,
  crop: "Ernte",
  reservePrice: "Reserve",
  bid: "Bestes Gebot",
  ask: "Bestes Angebot",
  last: "Zuletzt",
  volume: "24 Std.",
  asks: "Verkauf",
  bids: "Kauf",
  trades: "Letzte Geschäfte",
  noOrders: "Noch keine Aufträge.",
  buy: "Kaufen",
  sell: "Verkaufen",
  qty: "Einheiten",
  priceEach: "Preis pro Einheit",
  total: (v: number) => `Gesamt ${tide(v)}`,
  place: (side: "buy" | "sell"): string => (side === "buy" ? "Kaufauftrag erteilen" : "Verkaufsauftrag erteilen"),
  filled: (fills: number) => (fills > 0 ? `Auftrag erteilt: ${n(fills)} ${fills === 1 ? "Geschäft" : "Geschäfte"} abgeschlossen.` : "Auftrag ins Orderbuch gestellt."),
  myOrders: "Meine offenen Aufträge",
  orderLine: (side: "buy" | "sell", left: number, qty: number, crop: string, p: number) =>
    `${side === "buy" ? "Kauf" : "Verkauf"} ${n(left)}/${n(qty)} ${crop} zu ${price(p)}`,
  cancel: "Abbrechen",
  cancelled: "Auftrag abgebrochen, einbehaltene Waren zurückgegeben.",
  free: (v: number) => `Frei verfügbar: ${tide(v)}`,
  history: "Verlauf",
  log: {
    plant: (c: string, u: number, t: number) => `${c} gepflanzt (Saatgut ${tide(t)})`,
    harvest: (c: string, u: number) => `${n(u)} ${c} geerntet`,
    clear: (c: string) => `${c} ausgegraben`,
    reserve: (c: string, u: number, t: number) => `${n(u)} ${c} für ${tide(t)} an die Reserve verkauft`,
    buy: (c: string, u: number, t: number) => `${n(u)} ${c} für ${tide(t)} gekauft`,
    sell: (c: string, u: number, t: number) => `${n(u)} ${c} auf dem Markt verkauft, ${tide(t)} erhalten`,
    barter: (c: string, u: number) => `${n(u)} ${c} im Tausch erhalten`,
    produce: (c: string, u: number) => `${n(u)} ${c} von einer Firma abgeholt`,
    setup: (c: string, u: number, t: number) => `Firma für ${c} gegründet (${tide(t)})`,
    dismantle: (c: string) => `Firma für ${c} abgebaut`,
    feed: (c: string, u: number) => `Felder mit ${n(u)} ${c} gedüngt`,
    ship: (c: string, u: number) => `${n(u)} ${c} aus dem Orbit heruntergeschickt`,
    build: (c: string, u: number, t: number) => `Mit eigenen Materialien gebaut, ${tide(t)} gespart`,
    salvage: (c: string, u: number) => `${n(u)} Einheiten Materialien aus einem abgerissenen Gebäude zurückbekommen`,
    city: (c: string, u: number, t: number) => `${n(u)} ${c} für einen Stadtauftrag geliefert, ${tide(t)} erhalten`,
    project: (c: string, u: number) => `${n(u)} ${c} für ein Stadtprojekt gegeben`,
    farmorder: (c: string, u: number, t: number) => `${n(u)} ${c} für einen Auftrag geliefert, ${tide(t)} erhalten`,
  } as Record<string, (c: string, u: number, t: number) => string>,
  logOther: (c: string, u: number) => `${c} ${n(u)}`.trim(),
  close: "Schließen",
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Nicht gefunden.",
    not_owner: "Nur der Besitzer kann dieses Grundstück bewirtschaften.",
    crop: "Unbekannte Ernte.",
    land: "Hier wächst nichts.",
    building: "Hier steht ein Gebäude.",
    planted: "Hier wächst schon etwas.",
    not_ripe: "Noch ist nichts reif.",
    insufficient: "Nicht genug freie Tide (Willkommens-Tide sind nur für Land).",
    nothing: "Nicht genug in der Scheune.",
    units: "Prüfe die Anzahl der Einheiten.",
    too_little: "Zu wenig, um eine ganze TIDE wert zu sein.",
    cap: "Die Reserve hat ihr Tageslimit bei dir gekauft. Versuch den Stadtmarkt oder komm morgen wieder.",
    side: "Wähle Kaufen oder Verkaufen.",
    price: "Prüfe den Preis (mindestens 0.01 TIDE).",
    too_many: "Zu viele offene Aufträge. Brich zuerst einen ab.",
    place: "Das wächst hier nicht: Meeresfarmen sind für Wassergrundstücke, Ernten für Land.",
    works: "Auf diesem Grundstück arbeitet eine Firma.",
    action: "Etwas ist schiefgelaufen.",
    no_free: "Alle passenden Felder sind schon bepflanzt.",
    expired: "Dieser Auftrag ist abgelaufen.",
    rare_limit: "Du baust schon die Höchstzahl seltener Pflanzen gleichzeitig an.",
    network: "Keine Verbindung zum Landwirtschaftsamt. Versuch es erneut.",
  },
};
