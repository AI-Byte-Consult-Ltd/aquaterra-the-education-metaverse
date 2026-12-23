import type { TourStrings } from "./strings";

export const es: TourStrings = {
  label: "Recorrido",
  stepOf: (i, n) => `${i} de ${n}`,
  next: "Siguiente",
  back: "Atrás",
  skip: "Omitir el recorrido",
  done: "Empezar a explorar",
  close: "Cerrar el recorrido",
  steps: {
    drop: {
      title: "Esta gota brillante eres tú",
      body: "Estás en tu distrito de residencia. A donde vayas, la gota va contigo. Toca la etiqueta de abajo a la izquierda cuando quieras encontrarte.",
      action: "Muéstrame",
    },
    plot: {
      title: "Cada pedazo de tierra es una parcela",
      body: "La tierra y el agua se dividen en parcelas, cada una con su propia dirección. Toca una para ver su tamaño, clima, vista y precio. Busca una dirección arriba.",
    },
    buy: {
      title: "Compra terreno con Tide",
      body: (balance) => `${balance ? `Tienes ${balance} TIDE. ` : ""}Puedes comprar una parcela libre en el distrito donde estás: tócala y luego Comprar. Tu terreno gana Tide cada día; cóbralo en tu cartera.`,
      action: "Abrir la cartera",
    },
    build: {
      title: "Construye en tu parcela",
      body: "Toca una parcela tuya y pulsa Abrir parcela. Empieza con los cimientos y crece a 10, 30 y 60 pisos. Una tasa de permiso va al tesoro; los edificios más altos ganan más.",
    },
    travel: {
      title: "Viaja por el mundo",
      body: "Para comprar terreno en otro lugar, viaja allí. Toca una estación, puerto o aeropuerto y elige auto, tren, ferri o avión. Los pasajes se pagan en Tide y un impuesto de viaje va al tesoro.",
    },
    goal: {
      title: "Tu meta: llegar a Terra Incognita",
      body: "Muy al oeste, más allá del estrecho, hay una tierra inexplorada bajo la niebla. Pasa de Colono a Constructor: compra terreno, construye y ayuda a toda la ciudad a tender el puente. Los primeros exploradores pondrán nombre a sus costas.",
      action: "Ver el puente",
    },
  },
};
