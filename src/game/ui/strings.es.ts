import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const es: UiStrings = {
  network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  signIn: "Iniciar sesión",
  loading: "Cargando…",
  profile: "Perfil",
  myPlots: {
    title: "Mis parcelas",
    summary: (plots, districts, built, farms, works, piers) => `${n(plots)} ${plots === 1 ? "parcela" : "parcelas"} en ${districts} ${districts === 1 ? "distrito" : "distritos"} · ${built} construidas · granjas: ${farms} · empresas: ${works} · muelles: ${piers}`,
    allOnMap: "Todas en el mapa",
    search: "Dirección o distrito",
    allDistricts: "Todos los distritos",
    filters: { all: "Todo", empty: "Terreno libre", built: "Construidas", farm: "Granjas", works: "Empresas", pier: "Muelles" } as Record<string, string>,
    noLand: ["Aún no tienes terreno. Abre el ", "mapa del mundo", " y compra una parcela."] as [string, string, string],
    floors: (f) => `${f} pisos`,
    foundation: "Cimientos",
    cottage: "Casa de campo",
    access: { private: "privado", public: "público" } as Record<string, string>,
    onMap: "En el mapa",
    openPlot: "Abrir la parcela",
    noMatch: "Ninguna parcela coincide.",
  },
  invite: {
    title: "Trae a un vecino",
    viaPlay: (handle, gift, reward) => `Comparte AquaTerra con un amigo. Cuando se registre y te nombre, @${handle}, recibirá ${n(gift)} Tide al instante. Cuando haga su primera compra, tú recibirás ${n(reward)} Tide.`,
    viaLink: (gift, reward) => `Un amigo que entra con tu enlace recibe ${n(gift)} Tide al instante. Cuando haga su primera compra, tú recibirás ${n(reward)} Tide.`,
    copy: "Copiar invitación",
    copied: "Copiado",
    share: "Compartir",
    shareText: (handle, gift) => `Únete a mí en AquaTerra World, un mundo de simulación vivo. Descarga la app, regístrate y nómbrame, @${handle}, en Cartera → Trae a un vecino: recibes ${n(gift)} Tide extra.`,
    shareLink: (gift) => `Únete a mí en AquaTerra World, un mundo de simulación vivo. Regístrate con mi enlace y recibe ${n(gift)} Tide extra:`,
    placeholder: "¿Quién te invitó? @nombre de tu amigo",
    getGift: "Recibir regalo",
    gift: (v) => `Regalo de bienvenida: +${n(v)} Tide`,
    invitedBy: (who) => `Te invitó ${who}`,
    stats: (joined, settled, earned) => `Entraron con tu invitación: ${n(joined)} · se instalaron: ${n(settled)} · ganaste: ${n(earned)} Tide`,
    youWereInvited: (who) => ` · te invitó ${who}`,
    errors: {
      not_found: "No hay ningún residente con ese nombre.",
      self: "Ese es tu propio nombre.",
      already: "Ya nombraste al amigo que te invitó.",
      too_late: "Solo puedes nombrar a un amigo en tus primeros días en el mundo.",
      full: "Este amigo ya invitó al máximo de vecinos.",
      disabled: "Las invitaciones están en pausa ahora.",
    } as Record<string, string>,
  },
  webPush: {
    title: "Mantente al tanto",
    body: "Recibe un aviso cuando empiece un bono de Tide, llegue la Caravana Estelar o una tormenta alcance la costa.",
    turnOn: "Activar",
    notNow: "Ahora no",
    close: "Cerrar",
    on: "Las notificaciones están activadas. Te avisaremos de los bonos de Tide, la Caravana Estelar y las tormentas.",
  },
  plot: {
    workers: "Trabajadores",
    lives: (people) => `${people} ${people === 1 ? "persona vive aquí y trabaja" : "personas viven aquí y trabajan"} en las empresas y granjas del dueño.`,
    company: "Empresa",
    buildPier: "Construir un muelle",
    materials: "Materiales",
    storeCovers: (v) => `Tu almacén cubre ${n(v)} TIDE.`,
    depot: "Lo que falta viene del Depósito de Construcción, incluido en el precio.",
    industry: "Industria",
    workforce: "Mano de obra y pedidos de la ciudad",
    jobs: (workers, jobs, pct) => `${workers} de ${jobs} empleos cubiertos · producción ${pct}%`,
    moreHomes: ". Más casas traen más trabajadores.",
    demolish: (pct) => `La demolición devuelve el ${pct}% de los materiales y de 1 a 12 herramientas a tu almacén.`,
  },
  firstResident: {
    label: "Primer residente",
    about: "Una de las primeras personas en instalarse en AquaTerra. Tu primera compra de Tide trae de regalo una Baliza NICS para tu parcela.",
    buyNote: "Regalo de primer residente: tu primera compra de Tide trae también una Baliza NICS para tu parcela (una vez por residente).",
  },
  promoTitle: (pct) => `Bono de Tide: +${pct}%`,
  promoToast: (pct, from, to) => `Cada paquete de Tide trae un ${pct}% extra (${from} → ${to}). Por tiempo limitado.`,
  promoGet: "Obtener Tide",
  promo: (pct, ends) => `Cada paquete de Tide trae un ${pct}% extra, que llega a tu cartera con la compra. Termina en ${ends}.`,
  planet: { loading: "Cargando el planeta…", none: "No hay ningún planeta con ese número." },
  notFound: { text: "Página no encontrada", home: "Volver al inicio" },
  state: { ideas: "Ideas para NICS", rich: "Residentes más ricos", ideasTitle: "Ideas de los residentes.", ideasBody: "NICS AI reúne las ideas de los residentes para el mundo y las pasa al Consejo. El Consejo las somete a votación y los residentes deciden." },
};
