import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const es: StormStrings = {
  n,
  span,
  title: "Vigía de tormentas",
  short: "Vigía de tormentas",
  intro: (days) => `Cada ${days} días llega una tormenta desde el océano. Toda la ciudad se prepara unida: sacos de arena, malecones, faros a plena luz. Cuando pasa, la Reserva devuelve a cada uno lo que dio, y más si la ciudad resistió.`,
  heading: (name) => `Tormenta ${name}`,
  heads: (d) => `rumbo a ${d}`,
  passesIn: (s) => `pasa en ${s}`,
  progress: (p, t) => `${n(p)} / ${n(t)} puntos`,
  helpers: (k) => `${k} ${k === 1 ? "ayudante" : "ayudantes"}`,
  held: "Meta alcanzada: ¡la ciudad resiste!",
  help: "Cómo puedes ayudar",
  shift: "Hacer un turno",
  shiftDone: "El turno de hoy está hecho. Vuelve mañana.",
  shiftNote: "Gratis, una vez al día.",
  give: "Enviar productos",
  giveNote: "Desde tu almacén. 1 punto por cada TIDE del precio de la Reserva; los productos van a las existencias del Estado.",
  fund: "Fondo de defensa",
  fundNote: "TIDE para el Tesoro del Estado, 1 punto por TIDE.",
  emptyStore: "Tu almacén está vacío.",
  units: "Unidades",
  amount: "TIDE",
  send: "Enviar",
  points: (v) => `+${n(v)} puntos`,
  rewards: "Recompensas",
  rewardList: (pct, tide, top) => [
`La Reserva te devuelve lo que das, multiplicado por el avance de la ciudad (hasta 100%).`,
`Los turnos pagan ${n(tide)} TIDE por punto de la misma manera.`,
`Si se alcanza la meta: +${n(pct)}% adicional, y los tres que más ayudaron reciben ${top.map(n).join(" / ")} TIDE más.`,
`Nada de lo que construiste puede dañarse. Si no se alcanza la meta, solo hay recompensas menores.`,
],
  you: (p) => `Tu ayuda en esta tormenta: ${n(p)} puntos`,
  earned: (v) => `Ganado en tormentas: ${n(v)} TIDE`,
  last: (name, p, place, tide) => `Última tormenta, ${name}: ${n(p)} puntos, puesto ${place}, ${n(tide)} TIDE`,
  top: "Quienes más ayudaron",
  noTop: "Nadie ha ayudado todavía. Sé el primero.",
  past: "Tormentas pasadas",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "resistió",
  missedShort: "resistió en parte",
  paid: (v) => `${n(v)} TIDE pagados`,
  weathered: (k) => `Tormentas superadas: ${k}`,
  signIn: "Inicia sesión para ayudar",
  toast: { added: (p) => `+${n(p)} puntos para la ciudad` },
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_found: "No encontrado.",
    insufficient: "No tienes suficiente TIDE libre.",
    units: "¿Cuántas unidades?",
    nothing: "No hay suficientes bienes en tu almacén.",
    shift_done: "Ya hiciste un turno hoy.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<StormError, string>,
};
