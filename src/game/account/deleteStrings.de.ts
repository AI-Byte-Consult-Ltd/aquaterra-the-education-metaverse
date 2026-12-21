import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const de: DeleteStrings = {
  back: "AquaTerra World",
  title: "Dein AquaTerra-World-Konto löschen",
  intro: "AquaTerra World von AI Byte Consult Ltd. Du kannst dein Konto hier löschen, in der App oder in jedem Browser. Die Löschung erfolgt sofort und kann nicht rückgängig gemacht werden.",
  deletedTitle: "Sofort gelöscht",
  deleted: [
    "Deine E-Mail-Adresse, Anmeldecodes und Sitzungen.",
    "Dein Bürgername, @Name und Avatar.",
    "Verknüpfte Krypto-Wallet-Adressen.",
    "Deine Gespräche mit NICS AI und deine Einwilligung, deine Ideen und deine Unterstützung für Ideen.",
    "Deine Mitteilungen, deine Anwesenheit und deine Position auf der Karte.",
  ],
  keptTitle: "Was bleibt",
  kept: [
    "Was du gebaut hast, bleibt in der Welt (Land, Gebäude, Farmen, Straßen, Tide): Es geht auf einen anonymen Eintrag „ehemaliger Bewohner“ über, mit dem sich niemand anmelden kann und der keine Verbindung zu dir hat.",
    "Zahlungs- und Tide-Buchungen (Betrag, Zeit, Zahlungsreferenz) werden ohne deine E-Mail aufbewahrt, wie es das Buchhaltungsrecht verlangt und um Betrug zu verhindern. Revolut, Microsoft und Google bewahren ihre eigenen Zahlungsdaten nach ihren eigenen Richtlinien auf.",
  ],
  again: "Wenn du dich später mit derselben E-Mail wieder anmeldest, beginnst du ein neues, leeres Konto. Tide und Land des gelöschten Kontos können nicht wiederhergestellt werden.",
  errSession: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.",
  errFounder: `Das Gründerkonto kann hier nicht gelöscht werden. Schreib an ${MAIL}.`,
  errOther: `Etwas ist schiefgelaufen. Bitte versuch es erneut oder schreib an ${MAIL}.`,
  done: "Dein Konto wurde gelöscht.",
  home: "Zurück zu AquaTerra World",
  signInFirst: "Um zu bestätigen, dass du es bist, melde dich zuerst mit der E-Mail des Kontos an. Wir schicken einen Einmalcode.",
  signIn: "Zum Löschen anmelden",
  noAccess: `Kein Zugriff mehr auf diese E-Mail? Schreib an ${MAIL}, wir helfen dir.`,
  signedAs: "Angemeldet als",
  typeTo: ["Gib", "ein, um zu bestätigen."] as [string, string],
  button: "Mein Konto löschen",
  more: ["Mehr in unserer", "Datenschutzerklärung", "."] as [string, string, string],
};
