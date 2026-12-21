import type { OrbitError } from "./api";
import { bg } from "./strings.bg";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const it: OrbitStrings = {
  tide,
  n,
  title: "Orbita",
  short: "Orbita",
  backToWorld: "Torna al mondo",
  intro:
    "Sopra AquaTerra ruota il Sistema solare. I suoi pianeti, lune e asteroidi contengono 10.000 concessioni minerarie: le Milky Way Marvels. Porta a casa la tua concessione attraverso il Porto del Patrimonio ed estrai la sua risorsa ogni giorno. La Riserva di AquaTerra compra ciò che estrai in cambio di Tide.",
  stats: (total: number, owned: number, miners: number) => `${n(total)} concessioni · ${n(owned)} portate a casa · ${n(miners)} ${miners === 1 ? "minatore" : "minatori"}`,
  notLoaded: "Le carte del cielo vengono ancora disegnate dai registri NFT. Torna tra qualche minuto.",
  tapHint: "Tocca un pianeta per vederne lune e concessioni.",
  sun: "Sole",
  belt: "Fascia degli asteroidi",
  outer: "Sistema solare esterno",
  bodies: (k: number) => `${n(k)} ${k === 1 ? "corpo" : "corpi"}`,
  claims: (k: number) => `${n(k)} ${k === 1 ? "concessione" : "concessioni"}`,
  home: (k: number) => `${n(k)} a casa`,
  rarity: (r: number) => ["", "Comune", "Non comune", "Rara", "Epica", "Leggendaria", "Mitica"][r] ?? "",
  free: "Ancora sulla blockchain",
  yours: "Tua",
  resources: "Risorse",
  perUnit: (p: number) => `${p} TIDE a unità`,
  bring: "Porta a casa una concessione",
  bringNote: "Hai un NFT Milky Way Marvels? Collega il wallet nel Porto del Patrimonio e scambialo: diventa la stessa concessione qui.",
  mine: "Le mie concessioni",
  mineAll: "Estrai da tutte",
  minedToday: "Estratto oggi",
  perDay: (u: number, res: string) => `${n(u)} ${res} al giorno`,
  noClaims: "Non hai ancora concessioni.",
  hold: "La mia stiva",
  holdEmpty: "La stiva è vuota. Estrai dalle tue concessioni per riempirla.",
  sell: "Vendi",
  worth: (v: number) => `vale ${tide(v)}`,
  mined: (k: number) => `Estratto da ${n(k)} ${k === 1 ? "concessione" : "concessioni"}. Le risorse sono nella tua stiva.`,
  sold: (units: number, res: string, t: number, tax: number) => `Vendute ${n(units)} ${res} per ${tide(t)}. Il ${tax}% di imposta sul reddito va al Tesoro dello Stato.`,
  resets: (iso: string) => `Prossima estrazione tra ${hoursTo(iso)}`,
  history: "Attività recente",
  logMine: (u: number, res: string) => `Estratte ${n(u)} ${res}`,
  logSell: (u: number, res: string, t: number) => `Vendute ${n(u)} ${res} per ${tide(t)}`,
  signIn: "Accedi per vedere ed estrarre le tue concessioni.",
  soon: "Prossimamente: spedizioni dallo Spazioporto.",
  close: "Chiudi",
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Questo corpo non è sulle carte.",
    mined_today: "Hai già estratto da tutte le concessioni oggi. Torna domani.",
    no_claims: "Non hai ancora concessioni. Portane una a casa dal Porto del Patrimonio.",
    nothing: "Non hai questa risorsa nella stiva.",
    units: "Non hai così tante unità.",
    too_little: "Troppo poco da vendere: non fa nemmeno un TIDE intero.",
    action: "Qualcosa è andato storto.",
    network: "Problema di connessione. Controlla internet e riprova.",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
