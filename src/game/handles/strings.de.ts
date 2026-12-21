import type { HandleError } from "./api";
import type { HandleStrings } from "./strings";

export const de: HandleStrings = {
  label: "Dein @Name",
  hint: "Eindeutig, lateinische Buchstaben, Ziffern und _ (3–20). Darüber schicken dir Bewohner Tide.",
  pickTitle: "Wähle deinen @Namen",
  pickIntro: "Dein Name darf sich wiederholen, dein @Name nicht. Andere Bewohner finden dich darüber und schicken dir Tide.",
  suggested: "Den haben wir aus deinem Namen gemacht. Behalte ihn oder tippe einen eigenen.",
  autoNote: "Aus deinem Namen erstellt. Du kannst ihn einmal kostenlos ändern.",
  nextChange: (date: string) => `Du kannst ihn am ${date} wieder ändern.`,
  checking: "Wird geprüft…",
  free: (h: string) => `@${h} ist frei`,
  save: "Speichern",
  saved: "Gespeichert",
  keep: "Behalten und weiter",
  changed: (h: string) => `Dein Name ist jetzt @${h}`,
  searchHint: "@Name oder einen Namen eingeben",
  noMatches: "Kein Bewohner gefunden",
  errors: {
    session: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.",
    format: "Nutze 3–20 lateinische Buchstaben, Ziffern oder _ (kein _ am Anfang oder Ende).",
    reserved: "Dieser Name ist reserviert.",
    taken: "Dieser Name ist vergeben. Versuch einen anderen.",
    too_soon: "Du hast deinen Namen vor Kurzem geändert. Bitte warte noch.",
    network: "Verbindungsproblem. Prüfe dein Internet und versuch es erneut.",
  },
};
