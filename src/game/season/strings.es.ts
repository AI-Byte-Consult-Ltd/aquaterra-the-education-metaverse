import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const es: SeasonStrings = {
  n,
  days,
  title: "Temporadas",
  short: "Pase de Temporada",
  seasonName: (k) => `Temporada ${({ tides: "de las Mareas", embers: "de las Brasas", bloom: "de las Flores", stars: "de las Estrellas", harvest: "de la Cosecha", storms: "de las Tormentas", lanterns: "de los Faroles", frost: "de la Escarcha" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s) => `Temporada ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Cada temporada la ciudad propone misiones. Cultiva, pesca, pasea por la orilla, busca tesoros, viaja y construye: todo lo que haces de verdad cuenta. Gana XP, sube 20 niveles y reclama recompensas. Con el Pase Dorado cada nivel paga más, además de reliquias de NICS.",
  signIn: "Inicia sesión para jugar la temporada",
  endsIn: (s) => `Termina en ${s}`,
  level: (l, max) => `Nivel ${l} / ${max}`,
  xp: (x) => `${n(x)} XP`,
  toNext: (x) => `${n(x)} XP para el siguiente nivel`,
  maxed: "Nivel máximo alcanzado",
  checkin: (xp) => `Registro diario · +${xp} XP`,
  checkedIn: "Registro de hoy hecho",
  checkins: (c) => `${c} ${c === 1 ? "registro" : "registros"} esta temporada`,
  claimAll: (k) => `Reclamar ${k} ${k === 1 ? "recompensa" : "recompensas"}`,
  nothingToClaim: "No hay recompensas pendientes",
  gold: "Pase Dorado",
  goldOwned: "Pase Dorado activo",
  buyGold: (p) => `Obtener el Pase Dorado · ${n(p)} TIDE`,
  goldNote: "Más TIDE en cada nivel y reliquias de NICS en los niveles 10 y 20. Se recupera cuando llegas al máximo.",
  trackFree: "Gratis",
  trackGold: "Oro",
  rewardFind: { rare: "Hallazgo raro", relic: "reliquia de NICS" } as Record<string, string>,
  missionsTitle: "Misiones de la temporada",
  missions: {
    harvest: "Cosecha tus campos",
    haul: "Trae capturas del mar",
    comb: "Pasea por la orilla",
    dig: "Excava en la búsqueda del tesoro",
    travel: "Viaja por el mundo",
    plot: "Compra parcelas",
    reserve: "Vende cosechas a la Reserva",
    set: "Completa un conjunto del museo",
    treasure: "Encuentra un tesoro de NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Hecho",
  go: "Ir",
  leadersTitle: "Líderes de la temporada",
  noLeaders: "Haz tu registro diario para entrar en la tabla de la temporada.",
  checkinToast: (xp) => `Registro hecho: +${xp} XP`,
  passToast: "Pase Dorado activo. ¡Disfruta la temporada!",
  claimToast: (k, tide) => `${k} ${k === 1 ? "recompensa reclamada" : "recompensas reclamadas"}: +${n(tide)} TIDE`,
  findToast: (k) => `y ${k} ${k === 1 ? "Hallazgo" : "Hallazgos"} para tu caja del museo`,
  errors: {
    session: "Vuelve a iniciar sesión.",
    done: "Ya hiciste tu registro hoy.",
    owned: "Ya tienes el Pase Dorado esta temporada.",
    insufficient: "No tienes suficiente TIDE libre.",
    nothing: "Aún no hay recompensas pendientes.",
    busy: "Un momento, inténtalo de nuevo.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "Algo salió mal.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } satisfies Record<SeasonError, string>,
};
