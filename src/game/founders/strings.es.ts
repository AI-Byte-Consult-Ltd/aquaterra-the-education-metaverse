import type { FoundersStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const es: FoundersStrings = {
  title: "Ciudadanos Fundadores",
  short: "Ciudadanos Fundadores",
  kicker: "100 puestos · nunca se vuelven a emitir",
  headline: "Conviértete en Ciudadano Fundador de AquaTerra World",
  intro:
    "AquaTerra World es un mundo vivo de simulación creado por un pequeño equipo independiente, con su propia IA, NICS, que crece en su interior. Solo 100 personas serán alguna vez sus Ciudadanos Fundadores. Tu número es tuyo para siempre y nunca se vuelve a vender.",
  gets: (tide) => ["Un puesto numerado, del #1 al #100, por orden de llegada de los pagos", "Tu nombre en la estela conmemorativa junto a la Torre First Light", "Una insignia permanente de Ciudadano Fundador en tu perfil", `${n(tide)} TIDE para empezar a construir, abonados al instante`],
  honest: "La estela y la insignia se están creando ahora y llegarán pronto al juego. Tu puesto y su número quedan reservados desde el momento en que llega tu pago.",
  left: (l, s) => `Quedan ${l} de ${s} puestos`,
  soldOut: "Los 100 puestos están ocupados. Gracias, fundadores.",
  mine: (k) => `Eres el Ciudadano Fundador #${k}. Gracias por construir este mundo con nosotros.`,
  payCard: (p) => `Pagar ${p} con tarjeta`,
  payCrypto: (p, c) => `Pagar ${p} ${c}`,
  signIn: "Inicia sesión para tomar un puesto",
  waitingCrypto: "Tu pedido con cripto está abierto en la cartera: envía allí el importe exacto y el puesto es tuyo.",
  toWallet: "Abrir la cartera",
  storeNote: "Los puestos se venden en el sitio web: abre aquaterra.aibyteconsult.com/founders en tu navegador.",
  seatsTitle: "La estela",
  free: "gratis",
  failed: "Sin conexión con la ciudad. Inténtalo de nuevo.",
};
