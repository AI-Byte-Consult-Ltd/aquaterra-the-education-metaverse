import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h} h ${m} min` : m ? `${m} min ${x} s` : `${x} s`;
};

export const es: NamingStrings = {
  n,
  span,
  title: "Subasta de nombres",
  short: "Subasta de nombres",
  intro:
    "Pon tu nombre en el mapa de AquaTerra World. Cada día, algunas calles, islas y puertos salen a subasta durante 24 horas. La puja más alta gana el derecho a darle al lugar un nombre honorífico, visible para todos los residentes para siempre. Las direcciones no cambian: tu nombre aparece junto a ellas.",
  raised: (v) => `${n(v)} TIDE recaudados para el Tesoro del Estado`,
  rules: (hours, step, snipe, lead) => `Cada lote dura ${hours} horas. Una puja nueva debe superar a la más alta en un ${step}%. Una puja en los últimos ${snipe} minutos añade ${snipe} minutos. Si alguien te supera, tu TIDE vuelve al instante. Puedes liderar hasta ${lead} lotes a la vez. La puja ganadora va al Tesoro del Estado.`,
  kinds: { street: "Calle", island: "Isla", port: "Puerto" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "En subasta ahora",
  endsIn: (s) => `termina en ${s}`,
  ending: "cerrando…",
  reserve: (v) => `desde ${n(v)} TIDE`,
  top: (v, who) => `${n(v)} TIDE · ${who}`,
  noBids: "Aún no hay pujas",
  bids: (k) => `${k} ${k === 1 ? "puja" : "pujas"}`,
  youLead: "Vas ganando",
  bid: "Pujar",
  minBid: (v) => `mín. ${n(v)}`,
  showMap: "Ver en el mapa",
  free: (v, held) => `Libre: ${n(v)} TIDE${held ? ` · en pujas: ${n(held)}` : ""}`,
  buyTide: "Comprar TIDE",
  toName: "¡Ganaste! Ponle un nombre",
  namePh: "Nombre honorífico (3–28 letras)",
  save: "Poner nombre",
  hall: "Salón de los nombres",
  hallEmpty: "Aún no hay nombres. Los primeros se están ganando ahora mismo.",
  namedBy: (who) => `nombrado por ${who}`,
  waiting: (who) => `ganado por ${who}, el nombre llegará pronto`,
  clear: "Borrar",
  signIn: "Inicia sesión para pujar",
  honor: (name, who) => `“${name}” · nombre honorífico de ${who}`,
  toast: {
    bid: (v) => `Puja hecha: ${n(v)} TIDE. ¡Buena suerte!`,
    named: (s) => `“${s}” ya está en el mapa.`,
    cleared: "Nombre borrado.",
  },
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_found: "No encontrado.",
    closed: "Este lote está cerrado.",
    low: "Tu puja está por debajo del mínimo.",
    limit: "Ya lideras todos los lotes que puedes.",
    insufficient: "No tienes suficiente TIDE libre.",
    name: "Usa de 3 a 28 letras, números, espacios, - y ' (sin enlaces ni marcas).",
    named: "Ya tiene un nombre.",
    taken: "Ese nombre ya está en el mapa.",
    forbidden: "Solo el Fundador puede hacer eso.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<NamingError, string>,
};
