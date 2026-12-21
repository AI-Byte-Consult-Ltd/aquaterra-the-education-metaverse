import type { TourStrings } from "./strings";

export const de: TourStrings = {
  label: "Rundgang",
  stepOf: (i: number, n: number) => `${i} von ${n}`,
  next: "Weiter",
  back: "Zurück",
  skip: "Rundgang überspringen",
  done: "Los geht's",
  close: "Rundgang schließen",
  steps: {
    drop: {
      title: "Dieser leuchtende Tropfen bist du",
      body: "Du stehst in deinem Heimatbezirk. Wohin du auch gehst, der Tropfen geht mit. Tippe jederzeit auf das Feld unten links, um dich wiederzufinden.",
      action: "Zeig's mir",
    },
    plot: {
      title: "Jedes Stück Land ist ein Grundstück",
      body: "Land und Wasser sind in Grundstücke aufgeteilt, jedes mit eigener Adresse. Tippe ein Grundstück an, um Größe, Klima, Aussicht und Preis zu sehen. Oben kannst du nach einer Adresse suchen.",
    },
    buy: {
      title: "Kaufe Land für Tide",
      body: (balance: string | null) =>
        `${balance ? `Du hast ${balance} TIDE. ` : ""}Du kannst ein freies Grundstück in dem Bezirk kaufen, in dem du stehst: antippen, dann Kaufen. Dein Land bringt jeden Tag Tide; hol sie in deiner Wallet ab.`,
      action: "Wallet öffnen",
    },
    build: {
      title: "Bau auf deinem Grundstück",
      body: "Tippe ein Grundstück an, das dir gehört, und drücke Grundstück öffnen. Fang mit einem Fundament an und wachse dann auf 10, 30 und 60 Etagen. Eine Baugebühr geht an die Staatskasse; höhere Gebäude bringen mehr.",
    },
    travel: {
      title: "Bereise die Welt",
      body: "Um anderswo Land zu kaufen, reise dorthin. Tippe auf einen Bahnhof, Hafen oder Flughafen und wähle Auto, Zug, Fähre oder Flugzeug. Fahrpreise werden in Tide bezahlt, eine Reisesteuer geht an die Staatskasse.",
    },
    goal: {
      title: "Dein Ziel: Terra Incognita erreichen",
      body: "Weit im Westen, jenseits der Meerenge, liegt unerforschtes Land unter dem Nebel. Steig vom Siedler zum Baumeister auf: Kaufe Land, baue und hilf der ganzen Stadt, die Meerenge zu überbrücken. Die ersten Entdecker werden seine Küsten benennen.",
      action: "Zur Brücke",
    },
  },
};
