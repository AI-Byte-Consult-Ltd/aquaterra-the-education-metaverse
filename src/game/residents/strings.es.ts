import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const es: ResidentsStrings = {
  avatarTitle: "Tu avatar",
  chooseAvatar: "Elige tu avatar",
  avatarIntro: "Así te ven los demás residentes en el mapa. Puedes cambiarlo cuando quieras en tu perfil.",
  styles: {
    drop: "Gota",
    explorer: "Explorador",
    builder: "Constructor",
    sailor: "Marinero",
    scholar: "Erudito",
    pilot: "Piloto",
    diver: "Buzo",
    robot: "Robot",
    astronaut: "Astronauta",
    wisp: "Fuego fatuo",
  } satisfies Record<AvatarStyle, string>,
  colour: "Color",
  visible: "Mostrarme en el mapa a los demás residentes",
  visibleHint: "Si está desactivado, nadie más te ve en el mapa. Tú sigues viéndote.",
  save: "Guardar avatar",
  saving: "Guardando…",
  saved: "Guardado",
  next: "Siguiente",
  skip: "Omitir por ahora",
  online: (n) => (n === 1 ? "1 residente en línea" : `${n.toLocaleString("en")} residentes en línea`),
  recent: (n) => (n === 1 ? "1 residente en los últimos 3 días" : `${n.toLocaleString("en")} residentes en los últimos 3 días`),
  aloneNow: "Ahora no hay otros residentes en línea",
  showResidents: "Mostrar residentes",
  hideResidents: "Ocultar residentes",
  residentAway: "ausente",
  errors: {
    session: "Tu sesión ha terminado. Vuelve a iniciar sesión.",
    style: "Elige uno de los avatares.",
    hue: "Elige uno de los colores.",
    action: "No es posible.",
    network: "Problema de conexión. Revisa tu internet e inténtalo de nuevo.",
  } satisfies Record<ResidentsError, string>,
};
