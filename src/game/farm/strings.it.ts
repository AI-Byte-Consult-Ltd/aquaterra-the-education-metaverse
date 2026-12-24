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
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

/** Name with icon of any good in the storehouse: crops, materials and Orbit goods (sky + resource). */
export function goodName(t: { crops: Record<string, string>; icons: Record<string, string> }, k: string) {
  if (!t.crops[k] && k.startsWith("sky")) return `🛰️ ${k.slice(3, 4).toUpperCase()}${k.slice(4)} (Orbit)`;
  return `${t.icons[k] ?? ""} ${t.crops[k] ?? k}`;
}

export const it: FarmStrings = {
  n,
  tide,
  price,
  title: "Fattorie",
  short: "Fattorie",
  backToWorld: "Torna al mondo",
  intro:
    "Trasforma la tua terra in un campo, o il tuo lotto d'acqua in un allevamento marino di cozze, gamberi e pesce. Una coltura copre tutto il lotto: compra i semi, aspetta che cresca, raccoglila nel tuo granaio. Vendi il raccolto agli altri residenti al Mercato cittadino, o alla Riserva di AquaTerra al suo prezzo base.",
  stats: (fields: number, farmers: number) => `${n(fields)} ${fields === 1 ? "campo" : "campi"} in crescita · ${n(farmers)} ${farmers === 1 ? "agricoltore" : "agricoltori"}`,
  signIn: "Accedi per coltivare la tua terra.",
  crops: {
    rose: "Rose", tulip: "Tulipani", sunflower: "Girasoli", lavender: "Lavanda",
    strawberry: "Fragole", grape: "Uva", apple: "Mele", orange: "Arance",
    carrot: "Carote", potato: "Patate", tomato: "Pomodori", pumpkin: "Zucche",
    pine: "Abete", wheat: "Grano", rice: "Riso", tea: "Tè", coffee: "Caffè", mussel: "Cozze", shrimp: "Gamberi", fish: "Pesce",
    saffron: "Zafferano", truffle: "Tartufi", vanilla: "Vaniglia", pearl: "Perle", kelp: "Alghe", sushi: "Sushi", soap: "Sapone marino",
    wood: "Legname", clay: "Argilla", stone: "Pietra", sand: "Sabbia", iron: "Minerale di ferro", copper: "Minerale di rame", gold: "Oro", oil: "Petrolio greggio",
    bricks: "Mattoni", steel: "Acciaio", glass: "Vetro", concrete: "Cemento", materials: "Materiali da costruzione",
    furniture: "Mobili", tools: "Attrezzi", engine: "Motore", appliances: "Elettrodomestici", car: "Auto", boat: "Barca",
    seapod: "Kit Sea Pod", satellite: "Satellite", nicscore: "Chip NICS Core",
  } as Record<string, string>,
  icons: {
    rose: "🌹", tulip: "🌷", sunflower: "🌻", lavender: "💜", strawberry: "🍓", grape: "🍇", apple: "🍎", orange: "🍊",
    carrot: "🥕", potato: "🥔", tomato: "🍅", pumpkin: "🎃", wheat: "🌾", pine: "🎄", rice: "🍚", tea: "🍵", coffee: "☕️", mussel: "🦪", shrimp: "🦐", fish: "🐟",
    saffron: "🌸", truffle: "🍄", vanilla: "🌼", pearl: "⚪", kelp: "🌿", sushi: "🍣", soap: "🧼",
    wood: "🪵", clay: "🟫", stone: "🪨", sand: "⏳", iron: "⛏️", copper: "🟠", gold: "🥇", oil: "🛢️",
    bricks: "🧱", steel: "🔩", glass: "🪟", concrete: "🏗️", materials: "📦",
    furniture: "🪑", tools: "🛠️", engine: "⚙️", appliances: "📺", car: "🚗", boat: "🚤", seapod: "🫧", satellite: "🛰️", nicscore: "💠",
  } as Record<string, string>,
  groups: { flowers: "Fiori", fruit: "Frutta", vegetables: "Verdura", grain: "Cereali", plantation: "Piantagioni", sea: "Allevamento marino",
    raw: "Risorse grezze", material: "Materiali da costruzione", orbit: "Da Orbit", crafted: "Merci lavorate" },
  hours: (h: number) => (h >= 24 && h % 24 === 0 ? `${h / 24} ${h === 24 ? "giorno" : "giorni"}` : `${h} h`),
  myFields: "I miei campi",
  noPlots: "Non hai ancora terra. Compra prima un lotto nel mondo.",
  blockLand: "Qui c'è un cantiere: non cresce niente.",
  blockWorks: "Qui lavora un'azienda. Smontala in Industria per coltivare questa terra.",
  sections: { farm: "Raccolto", industry: "Risorse e materiali", craft: "Lavorati", orbit: "Orbit" } as Record<string, string>,
  blockBuilding: "Qui hai costruito una casa. Demoliscila nella finestra del lotto per coltivare questa terra.",
  empty: "Pronto da seminare",
  choose: "Scegli una coltura",
  growing: (crop: string, units: number, iso: string) => `${crop}: ${n(units)} maturi tra ${left(iso)}`,
  ripe: (crop: string, units: number, wilts: string) => `${crop}: ${n(units)} maturi! Raccogli entro ${left(wilts)} o metà appassisce.`,
  wilted: (crop: string) => `${crop}: appassito, ne resta metà`,
  harvest: "Raccogli",
  harvestAll: "Raccogli tutto il maturo",
  dig: "Estirpa",
  digConfirm: "I semi vanno persi. Tocca di nuovo",
  planted: (seed: number) => `Seminato. I semi sono costati ${tide(seed)}.`,
  harvested: (fields: number, units: number) => `Raccolti ${n(fields)} ${fields === 1 ? "campo" : "campi"}: ${n(units)} unità nel granaio.`,
  share: "Condividi",
  shareText: "Guarda la mia fattoria in AquaTerra World: ho appena fatto il raccolto. Vieni a coltivare accanto a me!",
  destroyed: (k: number) => `${n(k)} ${k === 1 ? "campo è stato coperto da costruzioni ed è andato perso" : "campi sono stati coperti da costruzioni e sono andati persi"}.`,
  barn: "Granaio",
  barnEmpty: "Il granaio è vuoto. Raccogli un campo o compra al mercato.",
  reserve: "Vendi alla Riserva",
  reserveNote: (cap: number, today: number, tax: number) =>
    `La Riserva compra al suo prezzo base, fino a ${tide(cap)} al giorno (oggi ${tide(today)}). Il ${tax}% di imposta sul reddito va al Tesoro dello Stato.`,
  sold: (units: number, crop: string, t: number, carry: number) =>
    `Venduti ${n(units)} ${crop} alla Riserva per ${tide(t)}.` + (carry > 0 ? ` ${cents(carry)} TIDE restano sul tuo credito presso la Riserva.` : ""),
  worth: (v: number) => `La Riserva paga ${cents(v)} TIDE`,
  credit: (c: number) => `Credito presso la Riserva: ${cents(c)} TIDE. Le piccole vendite si sommano qui e vengono pagate appena fanno un TIDE intero.`,
  market: "Vendi al mercato",
  marketMoved: "Mercato cittadino",
  marketMovedNote: "Raccolto, risorse e merci lavorate: ogni registro ordini ora ha la sua pagina.",
  marketNote: (tax: number) => `I residenti commerciano tra loro ai propri prezzi. Gli ordini si incontrano al prezzo dell'ordine arrivato per primo. Il venditore paga il ${tax}% di tassa al Tesoro dello Stato.`,
  crop: "Coltura",
  reservePrice: "Riserva",
  bid: "Miglior offerta d'acquisto",
  ask: "Miglior offerta di vendita",
  last: "Ultimo",
  volume: "24 h",
  asks: "In vendita",
  bids: "In acquisto",
  trades: "Scambi recenti",
  noOrders: "Ancora nessun ordine.",
  buy: "Compra",
  sell: "Vendi",
  qty: "Unità",
  priceEach: "Prezzo per unità",
  total: (v: number) => `Totale ${tide(v)}`,
  place: (side: "buy" | "sell"): string => (side === "buy" ? "Inserisci ordine d'acquisto" : "Inserisci ordine di vendita"),
  filled: (fills: number) => (fills > 0 ? `Ordine inserito: ${n(fills)} ${fills === 1 ? "scambio eseguito" : "scambi eseguiti"}.` : "Ordine inserito nel registro."),
  myOrders: "I miei ordini aperti",
  orderLine: (side: "buy" | "sell", left: number, qty: number, crop: string, p: number) =>
    `${side === "buy" ? "Compra" : "Vendi"} ${n(left)}/${n(qty)} ${crop} a ${price(p)}`,
  cancel: "Annulla",
  cancelled: "Ordine annullato, merci trattenute restituite.",
  free: (v: number) => `Disponibili da spendere: ${tide(v)}`,
  history: "Cronologia",
  log: {
    plant: (c: string, u: number, t: number) => `Seminato ${c} (semi ${tide(t)})`,
    harvest: (c: string, u: number) => `Raccolti ${n(u)} ${c}`,
    clear: (c: string) => `Estirpato ${c}`,
    reserve: (c: string, u: number, t: number) => `Venduti ${n(u)} ${c} alla Riserva per ${tide(t)}`,
    buy: (c: string, u: number, t: number) => `Comprati ${n(u)} ${c} per ${tide(t)}`,
    sell: (c: string, u: number, t: number) => `Venduti ${n(u)} ${c} al mercato, ricevuti ${tide(t)}`,
    barter: (c: string, u: number) => `Ottenuti ${n(u)} ${c} con il baratto`,
    produce: (c: string, u: number) => `Ritirati ${n(u)} ${c} da un'azienda`,
    setup: (c: string, u: number, t: number) => `Fondata un'azienda per ${c} (${tide(t)})`,
    dismantle: (c: string) => `Smontata un'azienda per ${c}`,
    feed: (c: string, u: number) => `Campi concimati con ${n(u)} ${c}`,
    ship: (c: string, u: number) => `Spediti ${n(u)} ${c} giù da Orbit`,
    build: (c: string, u: number, t: number) => `Costruito con materiali propri, risparmiati ${tide(t)}`,
    salvage: (c: string, u: number) => `Recuperate ${n(u)} unità di materiali da un edificio demolito`,
    city: (c: string, u: number, t: number) => `Consegnati ${n(u)} ${c} per un ordine della città, ricevuti ${tide(t)}`,
    project: (c: string, u: number) => `Donati ${n(u)} ${c} a un progetto della città`,
    farmorder: (c: string, u: number, t: number) => `Consegnati ${n(u)} ${c} per un ordine, ricevuti ${tide(t)}`,
  } as Record<string, (c: string, u: number, t: number) => string>,
  logOther: (c: string, u: number) => `${c} ${n(u)}`.trim(),
  close: "Chiudi",
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Non trovato.",
    not_owner: "Solo il proprietario può coltivare questo lotto.",
    crop: "Coltura sconosciuta.",
    land: "Qui non cresce niente.",
    building: "Qui c'è un edificio.",
    planted: "Qui sta già crescendo qualcosa.",
    not_ripe: "Ancora niente di maturo.",
    insufficient: "Tide liberi insufficienti (i Tide di benvenuto servono solo per la terra).",
    nothing: "Non abbastanza nel granaio.",
    units: "Controlla il numero di unità.",
    too_little: "Troppo poco per valere un TIDE intero.",
    cap: "La Riserva ha già comprato da te il limite giornaliero. Prova il Mercato cittadino o torna domani.",
    side: "Scegli compra o vendi.",
    price: "Controlla il prezzo (almeno 0,01 TIDE).",
    too_many: "Troppi ordini aperti. Annullane prima uno.",
    place: "Qui non cresce: gli allevamenti marini sono per i lotti d'acqua, le colture per la terra.",
    works: "Su questo lotto lavora un'azienda.",
    action: "Qualcosa è andato storto.",
    no_free: "Tutti i campi adatti sono già coltivati.",
    expired: "Questo ordine è terminato.",
    rare_limit: "Coltivi già il massimo di colture rare consentito.",
    network: "Nessuna connessione con l'ufficio agricolo. Riprova.",
  },
};
