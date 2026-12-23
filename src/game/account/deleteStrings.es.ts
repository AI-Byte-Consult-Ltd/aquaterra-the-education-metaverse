import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const es: DeleteStrings = {
  back: "AquaTerra World",
  title: "Elimina tu cuenta de AquaTerra World",
  intro: "AquaTerra World, de AI Byte Consult Ltd. Aquí puedes eliminar tu cuenta, en la app o en cualquier navegador. La eliminación es inmediata y no se puede deshacer.",
  deletedTitle: "Se elimina al instante",
  deleted: ["Tu correo electrónico, los códigos de acceso y las sesiones.", "Tu nombre de ciudadano, @usuario y avatar.", "Las direcciones de monederos cripto vinculados.", "Tus conversaciones con NICS AI y tu consentimiento, tus ideas y tus apoyos a otras ideas.", "Tus avisos, tu presencia y tu posición en el mapa."],
  keptTitle: "Lo que se conserva",
  kept: ["Lo que construiste sigue en el mundo (terrenos, edificios, granjas, carreteras, Tide): pasa a un registro anónimo de \"antiguo residente\" en el que nadie puede iniciar sesión y que no tiene ningún vínculo contigo.", "Los registros de pagos y movimientos de Tide (importe, hora, referencia del pago) se guardan sin tu correo, como exige la ley contable y para prevenir el fraude. Revolut, Microsoft y Google conservan sus propios registros de pago según sus políticas."],
  again: "Si más adelante vuelves a entrar con el mismo correo, empezarás con una cuenta nueva y vacía. El Tide y los terrenos de la cuenta eliminada no se pueden recuperar.",
  errSession: "Tu sesión ha terminado. Vuelve a iniciar sesión.",
  errFounder: `La cuenta del Fundador no se puede eliminar aquí. Escribe a ${MAIL}.`,
  errOther: `Algo salió mal. Inténtalo de nuevo o escribe a ${MAIL}.`,
  done: "Tu cuenta se ha eliminado.",
  home: "Volver a AquaTerra World",
  signInFirst: "Para confirmar que eres tú, primero inicia sesión con el correo de la cuenta. Te enviaremos un código de un solo uso.",
  signIn: "Iniciar sesión para eliminar",
  noAccess: `¿Ya no tienes acceso a ese correo? Escribe a ${MAIL} y te ayudaremos.`,
  signedAs: "Sesión iniciada como",
  typeTo: ["Escribe", "para confirmar."] as [string, string],
  button: "Eliminar mi cuenta",
  more: ["Más información en nuestra", "política de privacidad", "."] as [string, string, string],
};
