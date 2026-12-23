import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s % 60} s`;
};

export const es: HuntStrings = {
  n,
  dur,
  title: "Búsqueda del tesoro de NICS",
  short: "Búsqueda del tesoro",
  intro:
    "NICS ha escondido un tesoro en una parcela de la ciudad. Compra un boleto, viaja al distrito y excava. Cada excavación te dice qué tan cerca estás y señala el camino. Quien lo desentierre primero se lleva todo el fondo de premios y una reliquia rara de NICS para el Museo del Mar.",
  signIn: "Inicia sesión para unirte a la búsqueda",
  hiddenIn: "El tesoro está escondido en",
  prize: "Premio",
  pool: (pool, base) => `${n(pool)} de los boletos + ${n(base)} de la Reserva`,
  endsIn: (s) => `Termina en ${s}`,
  nextIn: (s) => `Próxima búsqueda en ${s}`,
  hunters: (h, d) => `${h} ${h === 1 ? "buscador" : "buscadores"} · ${d} ${d === 1 ? "excavación" : "excavaciones"}`,
  ticket: (price, digs) => `Comprar un boleto · ${n(price)} TIDE · ${digs} excavaciones`,
  tickets: (have, max) => `Boletos ${have}/${max}`,
  digsLeft: (d) => `${d === 1 ? "Queda 1 excavación" : `Quedan ${d} excavaciones`}`,
  free: (v) => `${n(v)} TIDE libres`,
  youAreIn: (d) => `Estás en ${d}`,
  away: (d) => `Viaja a ${d} para excavar`,
  goThere: "Ir allí en el mapa",
  tapPlot: "Toca una parcela en el mapa para elegir dónde excavar.",
  dig: "Excavar aquí",
  plotNo: (id) => `Parcela #${id}`,
  heat: { found: "¡Tesoro!", hot: "Muy cerca", warm: "Cerca", cool: "Lejos", cold: "Muy lejos" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "norte", ne: "noreste", e: "este", se: "sureste", s: "sur", sw: "suroeste", w: "oeste", nw: "noroeste", "": "" } as Record<string, string>,
  digToast: (heat, dir) => (dir ? `${heat}: ve hacia el ${dir}` : heat),
  foundToast: (prize) => `¡Encontraste el tesoro de NICS! +${n(prize)} TIDE`,
  relic: (name) => `y una reliquia de NICS: ${name}`,
  ticketToast: "Boleto comprado. ¡Buena suerte!",
  wonBy: (name) => `Encontrado por ${name}`,
  notFound: "Esta vez nadie lo encontró. El fondo pasa a la próxima búsqueda.",
  legend: "Tus excavaciones",
  others: "Excavado por otros",
  winnersTitle: "Quienes encontraron tesoros",
  noWinners: "Aún no se ha encontrado ningún tesoro. Sé el primero.",
  yourWins: (w) => `Encontraste ${w} ${w === 1 ? "tesoro" : "tesoros"}`,
  rulesTitle: "Cómo funciona",
  rules: (r) => [`Un boleto cuesta ${n(r.ticket)} TIDE y da ${r.digs} excavaciones. Hasta ${r.maxTickets} boletos por búsqueda. El dinero de los boletos va al fondo de premios.`, "Solo puedes excavar en el distrito donde estás. Viaja allí primero.", "Las pistas van de muy cerca a muy lejos. La flecha apunta al tesoro. El norte está arriba.", `Quien lo encuentra gana el fondo más ${n(r.base)} TIDE de la Reserva y una reliquia rara de NICS. Una búsqueda dura ${r.hours} horas; si nadie encuentra el tesoro, el fondo pasa a la siguiente.`],
  relics: { prism: "Prisma NICS", seed: "Semilla NICS" } as Record<string, string>,
  errors: {
    session: "Vuelve a iniciar sesión.",
    closed: "Esta búsqueda terminó. La próxima empieza pronto.",
    limit: "Ya tienes el máximo de boletos para esta búsqueda.",
    insufficient: "No tienes suficiente TIDE libre.",
    not_found: "Elige una parcela de tierra del distrito de la búsqueda.",
    away: "Primero viaja al distrito de la búsqueda.",
    no_digs: "No te quedan excavaciones. Compra un boleto.",
    dug: "Ya excavaste ahí.",
    busy: "Un momento, inténtalo de nuevo.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "Algo salió mal.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } satisfies Record<HuntError, string>,
};
