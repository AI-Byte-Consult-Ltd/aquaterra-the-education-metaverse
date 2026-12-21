import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const de: QuestsStrings = {
  tide,
  title: "Aufträge von NICS AI",
  short: "Aufträge",
  backToWorld: "Zurück zur Welt",
  intro:
    "Jeden Tag um Mitternacht UTC schaut sich NICS AI, der Geist der Stadt, an, was in AquaTerra passiert ist, und schreibt neue Aufträge: Orte, die wenige besuchen, Spiele, die wenige spielen, Entscheidungen, die auf Bürger warten. Die Belohnungen kommen aus dem NICS-AI-Fonds.",
  signIn: "Melde dich an, um Aufträge anzunehmen und Belohnungen abzuholen.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Besuche ${q.districtName}`, how: "Reise mit Auto, Zug, Fähre oder Flugzeug hin. Im Bezirk zu stehen zählt auch." };
      case "play":
        return { title: `Spiel ${q.title}`, how: `Eine Pop-up-Attraktion von NICS AI auf ${q.address}, ${q.districtName}. Reise zum Grundstück und spiel einmal (gewinnen oder verlieren).` };
      case "civic":
        return { title: "Sag deine Meinung", how: `${n(q.open)} ${q.open === 1 ? "Vorschlag wartet" : "Vorschläge warten"} im Gemeinwesen. Unterschreib heute eine Petition oder gib eine Stimme ab.` };
      case "ride":
        return { title: `Fahr mit: ${({ train: "Zug", ferry: "Fähre", plane: "Flugzeug" })[q.mode]}`, how: `Mach heute mindestens eine Reise mit: ${({ train: "Zug", ferry: "Fähre", plane: "Flugzeug" })[q.mode]}.` };
      case "ask":
        return { title: questionOf(q.topic), how: "Ein Versuch. Die Antwort steht auf der Seite des Gemeinwesens." };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "Heute keine Belohnung"),
  claim: "Abholen",
  claimed: "Abgeholt",
  done: "Erledigt",
  todo: "Offen",
  go: "Los",
  rightAnswer: "Richtig!",
  wrongAnswer: "Diesmal nicht. Komm morgen wieder.",
  paid: (v: number, tax: number) => `+${tide(v - tax)} in deine Wallet (${tide(tax)} Einkommensteuer an die Staatskasse)`,
  fundEmpty: "Erledigt! Der NICS-AI-Fonds für heute ist aufgebraucht, daher bringt dieser nichts. Morgen gibt es neue Aufträge und Belohnungen.",
  fund: "NICS-AI-Fonds",
  fundNote: "Wird täglich aus dem Anteil von NICS AI an der Staatsbesoldung gefüllt. Er bezahlt Aufträge und Minispiele.",
  potLeft: "Übrig für heute",
  people: "Heute belohnte Bürger",
  resets: (iso: string) => `Neue Aufträge in ${hoursTo(iso)}`,
  tax: (p: number) => `Belohnungen sind Einkommen: ${p}% Einkommensteuer gehen an die Staatskasse.`,
  why: "Warum NICS AI diese gewählt hat",
  journal: "Journal von NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `${tide(pot)} zurückgelegt, ${tide(paid)} an ${n(people)} ${people === 1 ? "Bürger" : "Bürger"} gezahlt`,
  errors: {
    session: "Bitte melde dich erneut an.",
    quest: "Dieser Auftrag steht nicht auf der heutigen Liste.",
    not_ready: "Noch nicht erledigt.",
    claimed: "Schon abgeholt.",
    answered: "Du hast heute schon geantwortet.",
    choice: "Wähle eine der Antworten.",
    action: "Etwas ist schiefgelaufen.",
    network: "Verbindungsproblem. Prüfe dein Internet und versuch es erneut.",
  },
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "Wie viele Bürger hat AquaTerra?",
    districts: "Wie viele Bezirke hat das Gemeinwesen?",
    council: "Wie viele Sitze des Rats des Ersten Lichts sind besetzt?",
    treasury: "Wie viele TIDE sind in der Staatskasse?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} Std. ${m} Min.` : `${m} Min.`;
};
