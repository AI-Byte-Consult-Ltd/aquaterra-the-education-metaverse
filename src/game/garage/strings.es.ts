import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const es: GarageStrings = {
  n,
  span,
  title: "Garaje y rutas",
  short: "Garaje y rutas",
  intro:
    "Tus propias ruedas, velas y alas. Lleva bienes de tu almacén a otros distritos y véndelos allí con una prima por la distancia, o entra en la carrera de hoy y llévate el fondo de premios.",
  tabs: { garage: "Garaje", routes: "Rutas comerciales", race: "Carrera" } as Record<string, string>,
  vehicle: { scooter: "Scooter", car: "Auto deportivo", truck: "Camión", yacht: "Yate", jet: "Jet privado", sleigh: "Trineo" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v) => `${n(v)} casillas/h`,
  hold: (v) => `capacidad: ${n(v)} unidades`,
  noRace: "no compite",
  buy: (p) => `Comprar · ${n(p)} TIDE`,
  owned: "En tu garaje",
  routesIntro: (base, per, max, wanted) => `Carga bienes de tu almacén y llévalos desde donde estás a otro distrito. Allí se venden al precio de la Reserva +${base}%, más un 1% por cada ${per} casillas (hasta +${max}%), y +${wanted}% extra por los bienes que el distrito busca hoy.`,
  from: (d) => `Desde ${d}`,
  needVehicle: "Primero compra un vehículo en el garaje.",
  emptyStore: "Tu almacén está vacío. Cosecha un campo o trae una captura del mar.",
  pickVehicle: "Vehículo",
  pickGood: "Bienes",
  pickUnits: "Unidades",
  pickTo: "Destino",
  wanted: "buscado hoy",
  premium: (p: number) => `+${p}%`,
  estimate: (v, h) => `≈ ${v.toFixed(2)} TIDE al llegar · ${h.toFixed(1)} h`,
  go: "Enviar",
  runs: "En ruta",
  arrives: (s) => `llega en ${s}`,
  arrived: "llegó",
  sold: (v) => `vendido por ${n(v)} TIDE`,
  unload: "Descargar y vender",
  today: (k, max) => `${k}/${max} viajes hoy`,
  earned: (v) => `Ganado en rutas: ${n(v)} TIDE`,
  raceIntro: (fee, bonus) => `Una carrera al día. Inscribe uno de tus vehículos por ${n(fee)} TIDE; se corre cuando termina el día (UTC). Cuenta la velocidad y también la suerte. Premios: 60% / 25% / 15% del fondo, y la Reserva añade ${n(bonus)} TIDE para quien gane.`,
  pool: (v) => `Fondo de premios: ${n(v)} TIDE`,
  startsIn: (s) => `Carrera en ${s}`,
  enter: (k) => `Participar con ${k}`,
  entered: (k) => `Compites con: ${k}`,
  runners: "En la parrilla",
  noRunners: "Aún no se ha inscrito nadie. Sé el primero.",
  last: (d) => `Última carrera · ${d}`,
  won: (v) => `Ganado en carreras: ${n(v)} TIDE`,
  signIn: "Inicia sesión para conducir",
  toast: {
    bought: "El vehículo está en tu garaje.",
    started: (h) => `En ruta · ${h.toFixed(1)} h`,
    delivered: (k, v) => `${k} ${k === 1 ? "entrega vendida" : "entregas vendidas"} por ${n(v)} TIDE`,
    entered: "Estás en la parrilla. ¡Buena suerte!",
  },
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_found: "No encontrado.",
    owned: "Ya lo tienes.",
    insufficient: "No tienes suficiente TIDE libre.",
    no_vehicle: "Primero necesitas ese vehículo.",
    busy: "Ese vehículo está en ruta.",
    limit: "Hoy no puedes hacer más viajes.",
    units: "¿Cuántas unidades?",
    hold: "No cabe en la bodega.",
    nothing: "No hay suficientes bienes en tu almacén.",
    not_ready: "Todavía no ha llegado nada.",
    no_race: "Los jets no compiten.",
    entered: "Ya estás en la carrera de hoy.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<GarageError, string>,
};
