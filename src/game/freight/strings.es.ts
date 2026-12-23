import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const es: FreightStrings = {
  n,
  span,
  title: "Carga de la ciudad",
  short: "Carga",
  intro:
    "Carga a granel por todo el mundo. Cada día los distritos publican contratos: necesitan un cargamento de un bien y pagan por encima del precio de la Reserva. Envía desde un distrito donde tengas una empresa o una granja. Los trenes y los ferris son baratos, pero necesitan una estación o un puerto en ambos extremos, así que las fábricas junto a las vías y los muelles llevan ventaja.",
  tabs: { contracts: "Contratos", shipments: "Envíos" } as Record<string, string>,
  mode: { truck: "Camión", train: "Tren de carga", ferry: "Ferri de carga" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed, rate, max) => `${n(speed)} casillas/h · ${rate}% del valor por cada 100 casillas · hasta ${n(max)} unidades`,
  needs: { truck: "carreteras, misma tierra", train: "estación en ambos extremos", ferry: "puerto en ambos extremos" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s) => `Nuevos contratos en ${s}`,
  moved: (u) => `${n(u)} unidades transportadas esta semana`,
  ship: "Enviar",
  from: "De",
  by: "En",
  units: "Unidades",
  noOrigin: "Envías desde distritos donde tienes una empresa o una granja. Primero crea una en Industria o Granjas.",
  noRoute: "No hay línea desde aquí: ni tierra común, ni estación, ni puerto.",
  estimate: (pay, fee, h) => `≈ ${pay.toFixed(1)} TIDE al entregar · costo ${n(fee)} TIDE · ${h.toFixed(1)} h`,
  have: (u) => `tienes ${n(u)}`,
  full: "Completo",
  today: (k, max) => `${k}/${max} envíos hoy`,
  hubShare: (p) => `El ${p}% del costo de un tren o ferri va al dueño de la estación o el puerto desde el que envías.`,
  shipments: "Tus envíos",
  none: "Aún no hay envíos.",
  arrives: (s) => `llega en ${s}`,
  arrived: "llegó",
  paid: (v) => `cobrado ${n(v)} TIDE`,
  unload: "Descargar y cobrar",
  earned: (v) => `Ganancia por carga: ${n(v)} TIDE`,
  signIn: "Inicia sesión para enviar",
  toast: {
    sent: (h, fee) => `En camino · ${h.toFixed(1)} h · costo ${n(fee)} TIDE`,
    delivered: (k, v) => `${k} ${k === 1 ? "envío entregado" : "envíos entregados"} · ${n(v)} TIDE`,
  },
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_found: "Ese contrato ya no existe.",
    mode: "Esa línea no une estos distritos.",
    origin: "Elige un distrito donde tengas una empresa o una granja.",
    limit: "Hoy no puedes hacer más envíos.",
    units: "¿Cuántas unidades?",
    too_big: "Demasiado para una sola carga de este tipo.",
    full: "El contrato no necesita tantas.",
    insufficient: "No tienes suficiente TIDE libre para el costo del envío.",
    nothing: "No hay suficientes bienes en tu almacén.",
    not_ready: "Todavía no ha llegado nada.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<FreightError, string>,
};
