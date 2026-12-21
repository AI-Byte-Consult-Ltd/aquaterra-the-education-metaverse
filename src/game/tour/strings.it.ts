import { bg } from "./strings.bg";
import type { TourStrings } from "./strings";

export const it: TourStrings = {
  label: "Tour",
  stepOf: (i: number, n: number) => `${i} di ${n}`,
  next: "Avanti",
  back: "Indietro",
  skip: "Salta il tour",
  done: "Inizia a esplorare",
  close: "Chiudi il tour",
  steps: {
    drop: {
      title: "Questa goccia luminosa sei tu",
      body: "Ti trovi nel tuo quartiere di casa. Ovunque tu vada, la goccia viene con te. Tocca il pulsante in basso a sinistra quando vuoi per ritrovarti.",
      action: "Mostrami",
    },
    plot: {
      title: "Ogni pezzo di terra è un lotto",
      body: "Terra e acqua sono divise in lotti, ognuno con il proprio indirizzo. Tocca un lotto per vederne dimensioni, clima, vista e prezzo. Cerca un indirizzo in alto.",
    },
    buy: {
      title: "Compra terreni con Tide",
      body: (balance: string | null) =>
        `${balance ? `Hai ${balance} TIDE. ` : ""}Puoi comprare un lotto libero nel quartiere in cui ti trovi: toccalo, poi Compra. La tua terra guadagna Tide ogni giorno; riscuotili nel wallet.`,
      action: "Apri il wallet",
    },
    build: {
      title: "Costruisci sul tuo lotto",
      body: "Tocca un lotto tuo e premi Apri lotto. Inizia con le fondamenta, poi sali a 10, 30 e 60 piani. Un permesso viene pagato al Tesoro; gli edifici più alti guadagnano di più.",
    },
    travel: {
      title: "Viaggia per il mondo",
      body: "Per comprare terreni altrove, vai lì. Tocca una stazione, un porto o un aeroporto e scegli auto, treno, traghetto o aereo. I biglietti si pagano in Tide e una tassa di viaggio va al Tesoro.",
    },
    goal: {
      title: "Il tuo obiettivo: raggiungere Terra Incognita",
      body: "Lontano a ovest, oltre lo stretto, si trova una terra inesplorata sotto la nebbia. Cresci da Colono a Costruttore: compra terreni, costruisci e aiuta tutta la città a gettare un ponte sullo stretto. I primi esploratori daranno il nome alle sue coste.",
      action: "Guarda il ponte",
    },
  },
};
