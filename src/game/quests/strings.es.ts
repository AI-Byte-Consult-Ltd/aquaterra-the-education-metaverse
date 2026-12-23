import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const es: QuestsStrings = {
  tide,
  title: "Misiones de NICS AI",
  short: "Misiones",
  backToWorld: "Volver al mundo",
  intro:
    "Cada día a medianoche UTC, NICS AI, la mente de la ciudad, mira lo que pasó en AquaTerra y escribe misiones nuevas: lugares que poca gente visita, juegos que pocos juegan, decisiones que esperan a los ciudadanos. Las recompensas salen del fondo de NICS AI.",
  signIn: "Inicia sesión para aceptar misiones y cobrar recompensas.",
  quest: (q) => {
switch (q.id) {
case "visit":
return { title: `Visita ${q.districtName}`, how: "Viaja allí en auto, tren, ferri o avión. También cuenta si ya estás en el distrito." };
case "play":
return { title: `Juega a ${q.title}`, how: `Una atracción temporal de NICS AI en ${q.address}, ${q.districtName}. Viaja a la parcela y juega una vez (ganes o pierdas).` };
case "civic":
return { title: "Haz oír tu voz", how: `${n(q.open)} ${q.open === 1 ? "propuesta espera" : "propuestas esperan"} en la Mancomunidad. Firma una petición o vota hoy.` };
case "ride":
return { title: `Viaja en ${{ train: "tren", ferry: "ferri", plane: "avión" }[q.mode]}`, how: `Haz hoy al menos un viaje en ${{ train: "tren", ferry: "ferri", plane: "avión" }[q.mode]}.` };
case "ask":
return { title: questionOf(q.topic), how: "Un solo intento. La respuesta está en la página de la Mancomunidad." };
}
},
  reward: (v) => (v > 0 ? `+${tide(v)}` : "Hoy sin recompensa"),
  claim: "Cobrar",
  claimed: "Recogido",
  done: "Hecho",
  todo: "Por hacer",
  go: "Ir",
  rightAnswer: "¡Correcto!",
  wrongAnswer: "Esta vez no. Vuelve mañana.",
  paid: (v, tax) => `+${tide(v - tax)} a tu cartera (${tide(tax)} de impuesto sobre la renta al Tesoro del Estado)`,
  fundEmpty: "¡Hecho! El fondo de NICS AI para hoy ya se gastó, así que esta no paga nada. Mañana habrá nuevas misiones y recompensas.",
  fund: "Fondo de NICS AI",
  fundNote: "Se nutre cada día de la parte de NICS AI en la nómina del Estado. Paga misiones y minijuegos.",
  potLeft: "Queda para hoy",
  people: "Ciudadanos premiados hoy",
  resets: (iso) => `Nuevas misiones en ${hoursTo(iso)}`,
  tax: (p) => `Las recompensas son ingresos: un ${p}% de impuesto sobre la renta va al Tesoro del Estado.`,
  why: "Por qué NICS AI eligió estas",
  journal: "Diario de NICS AI",
  journalLine: (pot, paid, people) => `Reservó ${tide(pot)}, pagó ${tide(paid)} a ${n(people)} ${people === 1 ? "ciudadano" : "ciudadanos"}`,
  errors: {
    session: "Vuelve a iniciar sesión.",
    quest: "Esta misión no está en la lista de hoy.",
    not_ready: "Aún no está hecha.",
    claimed: "Ya cobrada.",
    answered: "Ya respondiste hoy.",
    choice: "Elige una de las respuestas.",
    action: "Algo salió mal.",
    network: "Problema de conexión. Revisa tu internet e inténtalo de nuevo.",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "¿Cuántos ciudadanos tiene AquaTerra?",
    districts: "¿Cuántos distritos tiene la Mancomunidad?",
    council: "¿Cuántos escaños del Consejo de First Light están ocupados?",
    treasury: "¿Cuántos TIDE hay en el Tesoro del Estado?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
