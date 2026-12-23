import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "ahora" : s < 3600 ? `${Math.floor(s / 60)} min` : s < 86400 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 86400)} d`;
};

export const es: SocialStrings = {
  n,
  ago,
  title: "Plaza de la ciudad",
  short: "Plaza de la ciudad",
  intro:
    "Conoce a tus vecinos. Habla en el chat de la ciudad o en la sala de tu distrito, visita parcelas, firma sus libros de visitas y dale me gusta a los lugares que más te gusten.",
  tabs: { chat: "Chat", visit: "Visitar y firmar", mine: "Mi libro de visitas" } as Record<string, string>,
  city: "Toda la ciudad",
  district: (d: string) => d,
  placeholder: "Di algo agradable…",
  send: "Enviar",
  noMessages: "Aún no hay mensajes. Empieza la conversación.",
  report: "Denunciar",
  reported: "Denunciado",
  remove: "Eliminar",
  chatRules: (max) => `Solo texto, hasta ${max} caracteres, sin enlaces. Tres denuncias ocultan un mensaje.`,
  visitIntro: (tide, per) => `Visita parcelas de tu distrito y firma sus libros de visitas: el dueño recibe ${n(tide)} TIDE de la Reserva por cada firma. Hasta ${per} firmas al día.`,
  signsToday: (k, max) => `${k}/${max} firmas hoy`,
  notePh: "Deja una nota",
  sign: "Firmar",
  signed: "Firmado hoy",
  likes: (k: number) => `${n(k)}`,
  visits: (k) => `${n(k)} visitas`,
  owner: (o) => `de ${o}`,
  popular: "Parcelas con más me gusta",
  noPopular: "Aún no hay me gusta.",
  nothingToVisit: "Aquí aún no hay parcelas de vecinos que visitar.",
  mineIntro: (v, l) => `${n(v)} visitantes · ${n(l)} me gusta en tus parcelas`,
  noGuests: "Nadie ha firmado aún tus libros de visitas.",
  myPlots: "Tus parcelas",
  signIn: "Inicia sesión para participar",
  toast: { signed: "Firmado. El dueño lo verá.", liked: "Te gusta", unliked: "Me gusta retirado", reported: "Gracias, denuncia enviada." },
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_found: "No encontrado.",
    own: "Esa es tu propia parcela.",
    limit: "No hay más firmas por hoy.",
    link: "No se permiten enlaces.",
    empty: "Primero escribe algo.",
    slow: "Ve un poco más despacio.",
    signed: "Ya lo firmaste hoy.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<SocialError, string>,
};
