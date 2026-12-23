import type { MuseumStrings } from "./strings";

export const es: MuseumStrings = {
  title: "Museo de Arte Digital",
  short: "Museo",
  sign: "AQUATERRA · MUSEO DE ARTE DIGITAL",
  intro:
    "Una sala de luz en el corazón de First Light City. Pasea entre las obras NFT de las colecciones de AquaTerra y encuentra tus propias piezas en las paredes.",
  enter: "Entrar al museo",
  back: "Volver a la ciudad",
  loading: "Abriendo las salas…",
  loadingArt: (k, n) => `Colgando las obras · ${k} / ${n}`,
  works: (n) => `${n} obras en las paredes`,
  yours: (n) => (n ? `${n} de ellas son tuyas` : "Vincula un monedero en Patrimonio para mostrar aquí tus propios NFT"),
  yourPiece: "De tu colección",
  help: {
    desktop: "WASD o flechas para caminar · Mayús para correr · arrastra para mirar · rueda para acercar · haz clic en una obra para verla",
    touch: "Palanca izquierda para caminar · arrastra para mirar · toca una obra para verla",
  },
  vr: "Entrar en RV",
  vrNone: "La RV necesita el navegador de un visor (Meta Quest y similares)",
  quality: { high: "Brillo activado", low: "Brillo desactivado" },
  view: "Ver en la sala",
  close: "Cerrar",
  noWebgl: "Este dispositivo no puede mostrar escenas 3D. Prueba un navegador más nuevo u otro dispositivo.",
  card: {
    collection: "Colección",
    chain: "Cadena",
    token: "Token",
  },
  you: "Tú",
};
