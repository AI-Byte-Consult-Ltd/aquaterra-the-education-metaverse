import type { StartStrings } from "./strings";

export const de: StartStrings = {
  brand: "AQUATERRA",
  world: "WORLD",
  tagline: "Eine lebendige Simulationswelt aus Ozeanen und Inseln, mitgestaltet von NICS AI",
  loading: ["Die Inseln heben sich", "Die Ozeane füllen sich", "Die Stadt geht an", "NICS AI erwacht"],
  ready: "Welt bereit",
  tipLabel: "NICS-Tipp",
  tips: [
    "Auf Küstengrundstücken kann ein Steg stehen, und Boote brauchen einen zum Anlegen.",
    "Die Sternenkarawane kommt dreimal am Tag durch das Sternentor und bleibt zwei Stunden.",
    "Jeder neue Bewohner startet mit 1,000 Tide.",
    "Farmen wachsen auf ganzen Grundstücken. Verkaufe die Ernte auf dem Stadtmarkt.",
    "Terra Incognita wartet im Westen unter dem Nebel. Die Brücke öffnet sie.",
    "Jedes Land erklimmt seinen eigenen Technologiebaum, von der Steinzeit bis NICS.",
    "Gesetze werden im Gemeinwesen von den Bewohnern vorgeschlagen und abgestimmt.",
  ],
  continueAs: (name: string) => `Weiter als ${name}`,
  continueHint: "Zurück zu deinen Grundstücken",
  enter: "Welt betreten",
  start: "Jetzt spielen",
  startHint: "Kostenlos, ohne Anmeldung · erst umsehen",
  signIn: "Ich wohne schon hier",
  signInHint: "Mit dem E-Mail-Code anmelden",
  switchAccount: "Konto wechseln",
  site: "Über AquaTerra",
};
