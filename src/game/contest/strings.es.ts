import type { ContestStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

export const es: ContestStrings = {
  n,
  title: "Copa de la Temporada",
  short: "Copa de la Temporada",
  kicker: "Entrada gratis · ganan los 3 primeros",
  headline: "La Copa de la Temporada de las Mareas",
  intro:
    "El primer concurso de AquaTerra. Juega la temporada: cultiva, pesca, busca tesoros, viaja, compra y construye terreno. Cada misión de temporada completada y cada registro diario dan XP. Al acabar la temporada, los tres residentes con más XP ganan TIDE y parcelas.",
  endsIn: (s) => `Termina en ${s}`,
  ended: "La temporada ha terminado. Los ganadores se anuncian en 3 días.",
  prize: (tide, plots) => `${n(tide)} TIDE + ${plots} ${plots === 1 ? "parcela" : "parcelas"}`,
  place: (p) => (p === 1 ? "1.er puesto" : p === 2 ? "2.º puesto" : "3.er puesto"),
  plotNote: (max) => `Parcelas de premio: el ganador elige cualquier parcela de tierra libre con un precio de hasta ${n(max)} TIDE.`,
  howTitle: "Cómo participar",
  how: ["Inicia sesión y abre el Pase de Temporada. Haz el registro diario una vez y ya participas.", "Completa misiones de temporada: cosechas, pescas, paseos por la orilla, excavaciones, viajes, compra de parcelas, ventas, colecciones del museo, tesoros.", "Regístrate cada día: cada registro suma XP.", "Mira la clasificación de abajo. Es la misma lista en directo que en la página del Pase de Temporada."],
  rulesTitle: "Reglas",
  rules: ["La participación es gratis. No hace falta comprar nada para participar ni para ganar.", "Puntuación = solo XP de temporada. El Pase Dorado y el TIDE comprado no suman XP; todas las misiones se pueden hacer con los 1,000 TIDE que recibe cada nuevo residente.", "Empates: gana el rango de carrera más alto y, después, quien se unió antes.", "Una cuenta por persona. Las cuentas del equipo de AquaTerra juegan pero no reciben premio: pasa al siguiente residente. Los bots y las cuentas múltiples quedan descalificados.", "Los premios salen de la Reserva de AquaTerra en los 3 días posteriores al fin de la temporada. Son TIDE y parcelas del juego; no se cambian por dinero.", "Los ganadores se anuncian en el canal de noticias de AquaTerra y en Threads.", "Google, Apple y Microsoft no patrocinan este concurso ni participan en él."],
  leadersTitle: "Clasificación en directo",
  noLeaders: "Aún no se ha registrado nadie. Sé el primero.",
  xp: (x) => `${n(x)} XP`,
  you: (x) => `Tu puntuación: ${n(x)} XP`,
  toSeason: "Abrir el Pase de Temporada",
  toMap: "Buscar terreno en el mapa",
  toWallet: "Obtener TIDE",
  plotsTitle: "Por qué importa el terreno",
  plots:
    "Las parcelas son el corazón del juego. Con dos parcelas compradas completas una misión de temporada, cada parcela rinde el 1% de su precio al día, y las casas y granjas en ella hacen subir a tu distrito en la Clasificación de distritos semanal.",
};
