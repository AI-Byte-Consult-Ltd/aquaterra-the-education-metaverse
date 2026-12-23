import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const es: EstateStrings = {
  n,
  title: "Propiedades y niveles",
  short: "Propiedades",
  intro: (pct, max) => `Mejora tus edificios nivel a nivel. Cada nivel suma +${pct}% al ingreso diario de una casa o un rascacielos, hasta el nivel ${max}. Los distritos que crecen también pagan: los edificios en un Pueblo, una Ciudad o una Metrópolis ganan más. Llena tu distrito de casas y empresas y todos allí salen ganando.`,
  levelName: ["Estándar", "Renovado", "Confort", "Prémium", "Lujo", "Icónico"],
  districtName: ["Frontera", "Asentamiento", "Pueblo", "Ciudad", "Metrópolis"],
  kind: { cottage: "Casa de campo", tower: "Rascacielos" } as Record<string, string>,
  floors: (f) => `${f} pisos`,
  perDay: (v) => `${v.toFixed(1)} TIDE al día`,
  base: (v) => `base ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v) => `${n(v)} TIDE por cobrar`,
  up: (p) => `Subir de nivel · ${n(p)} TIDE`,
  mats: (need, have, depot) => `+ ${n(need)} materiales de construcción${have > 0 ? ` (tienes ${n(have)})` : ""}${depot && need > have ? `, el resto del Depósito a ${depot.toFixed(2)} cada uno` : ""}`,
  max: "Nivel máximo",
  notReady: "Aún en construcción",
  none: "Aún no tienes edificios terminados. Primero construye una casa o un rascacielos en tu parcela.",
  districts: "Distritos que pagan un bono",
  noDistricts: "Aún ningún distrito es Pueblo. Las casas y las empresas hacen crecer un distrito.",
  bonusTable: (t, c, m) => `Pueblo +${t}% · Ciudad +${c}% · Metrópolis +${m}%`,
  score: (s) => `puntos ${n(s)}`,
  signIn: "Inicia sesión para ver tus propiedades",
  toast: { up: (l) => `¡Ahora es ${l}!` },
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_owner: "Esa parcela no es tuya.",
    no_building: "Ahí no hay ningún edificio.",
    building: "Espera a que esté terminado.",
    max_level: "Ya está en el nivel máximo.",
    insufficient: "No tienes suficiente TIDE libre.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<EstateError, string>,
};
