import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const es: OrbitStrings = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "Volver al mundo",
  intro:
    "Sobre AquaTerra gira el Sistema Solar. Sus planetas, lunas y asteroides guardan 10,000 concesiones mineras: las Milky Way Marvels. Trae tu concesión a casa por el Puerto del Patrimonio y extrae su recurso cada día. La Reserva de AquaTerra te lo compra por Tide.",
  stats: (total, owned, miners) => `${n(total)} concesiones · ${n(owned)} traídas a casa · ${n(miners)} ${miners === 1 ? "minero" : "mineros"}`,
  notLoaded: "Las cartas estelares aún se están trazando a partir de los registros NFT. Vuelve en unos minutos.",
  tapHint: "Toca un planeta para ver sus lunas y concesiones.",
  sun: "Sol",
  belt: "Cinturón de asteroides",
  outer: "Sistema Solar exterior",
  bodies: (k) => `${n(k)} ${k === 1 ? "cuerpo" : "cuerpos"}`,
  claims: (k) => `${n(k)} ${k === 1 ? "concesión" : "concesiones"}`,
  home: (k) => `${n(k)} en casa`,
  rarity: (r) => RARITY[r] ?? "",
  free: "Aún en la cadena",
  yours: "Tuyo",
  resources: "Recursos",
  perUnit: (p) => `${p} TIDE por unidad`,
  bring: "Traer una concesión a casa",
  bringNote: "¿Tienes un NFT Milky Way Marvels? Vincula tu monedero en el Puerto del Patrimonio y canjéalo: aquí se convierte en la misma concesión.",
  mine: "Mis concesiones",
  mineAll: "Extraer de todas",
  minedToday: "Ya extraído hoy",
  perDay: (u, res) => `${n(u)} de ${res} al día`,
  noClaims: "Aún no tienes concesiones.",
  hold: "Mi bodega",
  holdEmpty: "La bodega está vacía. Trabaja tus concesiones para llenarla.",
  sell: "Vender",
  worth: (v) => `vale ${tide(v)}`,
  mined: (k) => `Extrajiste de ${n(k)} ${k === 1 ? "concesión" : "concesiones"}. Los recursos están en tu bodega.`,
  sold: (units, res, t, tax) => `Vendiste ${n(units)} de ${res} por ${tide(t)}. El ${tax}% de impuesto sobre la renta va al Tesoro del Estado.`,
  resets: (iso) => `Próxima extracción en ${hoursTo(iso)}`,
  history: "Actividad reciente",
  logMine: (u, res) => `Extracción: ${n(u)} de ${res}`,
  logSell: (u, res, t) => `Venta: ${n(u)} de ${res} por ${tide(t)}`,
  signIn: "Inicia sesión para ver y trabajar tus concesiones.",
  soon: "Próximamente: expediciones desde el Skyport.",
  close: "Cerrar",
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_found: "Este cuerpo no está en las cartas.",
    mined_today: "Hoy ya extrajiste de todas tus concesiones. Vuelve mañana.",
    no_claims: "Aún no tienes concesiones. Trae una por el Puerto del Patrimonio.",
    nothing: "No hay nada de este recurso en tu bodega.",
    units: "No tienes tantas unidades.",
    too_little: "Es muy poco para vender: no llega a un TIDE entero.",
    action: "Algo salió mal.",
    network: "Problema de conexión. Revisa tu internet e inténtalo de nuevo.",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
