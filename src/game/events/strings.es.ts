import type { NewsStrings } from "./strings";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const es: NewsStrings = {
  span,
  title: "Noticias del mercado",
  short: "Noticias del mercado",
  intro:
    "El mundo está vivo y sus precios también. Sequías, tormentas, hallazgos de mineral y auges de la construcción mueven el precio de la Reserva de los bienes afectados durante uno a tres días. Todo lo sigue: la venta a la Reserva, las rutas comerciales, los contratos de carga y el Depósito de Construcción. Vende cuando sube, aguanta cuando baja.",
  now: "Ahora mismo",
  quiet: "Día tranquilo en los mercados. Un nuevo evento puede empezar al cambiar el día.",
  past: "Hace poco",
  ends: (s) => `termina en ${s}`,
  nextDay: (s) => `Próximas noticias en ${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Precios ahora",
  failed: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  kind: {
    drought: { emoji: "🌵", title: "Sequía", text: "Campos secos en todo el sur: escasean la fruta, la verdura y el grano." },
    bumper: { emoji: "🌾", title: "Cosecha abundante", text: "Los graneros rebosan: fruta, verdura y grano están baratos." },
    stormsea: { emoji: "🌊", title: "La tormenta deja los barcos en puerto", text: "Mar agitado: pescado, mejillones y camarones escasean en los muelles." },
    calmsea: { emoji: "🐟", title: "Mar en calma, redes llenas", text: "Una larga calma y grandes capturas: el marisco está barato." },
    boom: { emoji: "🏗️", title: "Auge de la construcción", text: "Grúas por todas partes: se buscan ladrillos, concreto, acero, vidrio y materiales de construcción." },
    orestrike: { emoji: "⛏️", title: "Hallazgo de mineral", text: "Una rica veta nueva en las colinas: abundan el hierro, el cobre y la piedra." },
    goldrush: { emoji: "🪙", title: "Fiebre del oro", text: "Hoy todos quieren oro." },
    oilglut: { emoji: "🛢️", title: "Exceso de petróleo", text: "Los tanques están llenos: el petróleo está barato." },
    festival: { emoji: "🌷", title: "Festival de las flores", text: "La ciudad adorna cada calle: las flores se venden caras." },
    frost: { emoji: "❄️", title: "Helada en las plantaciones", text: "Una noche fría golpeó el té y el café." },
    techfair: { emoji: "🤖", title: "Feria de tecnología", text: "Toda la ciudad habla de los productos artesanales." },
    timber: { emoji: "🪵", title: "Exceso de madera", text: "Demasiada madera, arcilla y arena en el mercado." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};
