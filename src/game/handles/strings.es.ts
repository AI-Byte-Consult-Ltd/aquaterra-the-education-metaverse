import type { HandleError } from "./api";
import type { HandleStrings } from "./strings";

export const es: HandleStrings = {
  label: "Tu @usuario",
  hint: "Único, con letras latinas, números y _ (3–20). Con él te envían Tide los residentes.",
  pickTitle: "Elige tu @usuario",
  pickIntro: "Tu nombre se puede repetir, tu @usuario no. Con él te encuentran otros residentes y te envían Tide.",
  suggested: "Lo creamos a partir de tu nombre. Quédatelo o escribe el tuyo.",
  autoNote: "Creado a partir de tu nombre. Puedes cambiarlo una vez gratis.",
  nextChange: (date) => `Podrás cambiarlo de nuevo el ${date}.`,
  checking: "Comprobando…",
  free: (h) => `@${h} está libre`,
  save: "Guardar",
  saved: "Guardado",
  keep: "Conservar y seguir",
  changed: (h) => `Tu usuario ahora es @${h}`,
  searchHint: "Escribe @usuario o un nombre",
  noMatches: "No se encontró ningún residente",
  errors: {
    session: "Tu sesión ha terminado. Vuelve a iniciar sesión.",
    format: "Usa de 3 a 20 letras latinas, números o _ (sin _ al principio ni al final).",
    reserved: "Este usuario está reservado.",
    taken: "Este usuario ya está en uso. Prueba con otro.",
    too_soon: "Cambiaste tu usuario hace poco. Espera un tiempo.",
    network: "Problema de conexión. Revisa tu internet e inténtalo de nuevo.",
  } satisfies Record<HandleError, string>,
};
