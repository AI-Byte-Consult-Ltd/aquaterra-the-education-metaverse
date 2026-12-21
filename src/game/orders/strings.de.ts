import type { OrderError } from "./api";
import type { OrderStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const de: OrderStrings = {
  n,
  tide,
  title: "Stadtaufträge",
  short: "Aufträge",
  backToWorld: "Zurück zur Welt",
  intro:
    "Jeden Tag schaut NICS AI, was die Stadt braucht, und gibt Aufträge aus: Ernte für ein Fest, Ziegel für eine Brücke, Fisch für den Hafenmarkt. Liefere aus deinem Lager, und die Stadt zahlt mehr als die Reserve. Aufträge enden um Mitternacht UTC, erfüllt oder nicht.",
  nics: "NICS AI, Stadtplaner",
  today: "Heutige Aufträge",
  none: "Heute keine Aufträge.",
  endsIn: (h: number, m: number) => `Neue Aufträge in ${h} Std. ${m} Min.`,
  projects: {
    feast: "das Gründerfest", canteen: "die Schulkantinen", foodbank: "die Tafel der Stadt", festival: "das Erntefest",
    fishmarket: "den Fischmarkt am Hafen", harbourfeast: "das Hafenfest",
    bridge: "eine neue Brücke", school: "eine neue Schule", harbour: "die Hafenarbeiten", clinic: "eine neue Klinik", library: "die Stadtbibliothek", seawall: "den Deich",
    foundry: "die Stadtgießerei", roads: "Straßenreparaturen", station: "den neuen Bahnhof", workshop: "die Stadtwerkstätten",
  } as Record<string, string>,
  need: (q: number, good: string, project: string) => `${n(q)} ${good} für ${project}`,
  pays: (r: number, p: number, pct: number) => `Zahlt ${n(r)} TIDE pro Einheit (Reserve ${n(p)}, +${pct - 100}%)`,
  progress: (d: number, q: number, s: number) => `${n(d)} von ${n(q)} geliefert · ${n(s)} ${s === 1 ? "Lieferant" : "Lieferanten"}`,
  filled: "Erfüllt. Danke!",
  youHave: (h: number) => `Du hast ${n(h)}`,
  deliver: (u: number, t: number) => `${n(u)} für ${tide(t)} liefern`,
  howToGet: "Bau es auf einer Farm an, stell es in der Industrie her oder kauf es auf dem Markt.",
  signIn: "Melde dich an, um an die Stadt zu liefern.",
  rules: (share: number, cap: number, tax: number) =>
    `Ein Bewohner erfüllt höchstens ${share}% eines Auftrags und verdient mit Aufträgen bis zu ${tide(cap)} am Tag. Die Bezahlung kommt aus der AquaTerra-Reserve; ${tax}% Einkommensteuer gehen an die Staatskasse. Gelieferte Waren verbraucht die Stadt.`,
  earned: (v: number, cap: number) => `Heute mit Aufträgen verdient: ${tide(v)} von ${tide(cap)}`,
  past: "Letzte Tage",
  pastRow: (o: number, f: number, u: number, t: number) => `${f} von ${o} erfüllt · ${n(u)} Einheiten · ${tide(t)} gezahlt`,
  workforce: "Arbeitskräfte",
  workforceIntro: (base: number) =>
    `In deinen Häusern wohnen NPC-Bewohner, und sie arbeiten in deinen Firmen und Farmen. Mit genug Leuten läuft alles auf voller Geschwindigkeit; ohne jemanden läuft es mit ${base}%.`,
  people: "Menschen in deinen Häusern",
  jobs: "Arbeitsplätze in deinen Firmen und Farmen",
  output: "Leistung",
  outputNote: (pct: number, people: number, jobs: number) =>
    jobs === 0 ? "Noch keine Arbeitsplätze: Gründe eine Firma oder bestelle ein Feld." : people >= jobs ? `Voll besetzt: ${pct}% Tempo.` : `Es fehlen ${n(jobs - people)} ${jobs - people === 1 ? "Arbeiter" : "Arbeiter"}: ${pct}% Tempo. Baue Häuser, um zu wachsen.`,
  homes: "Häuser",
  noHomes: "Noch keine Häuser. In einem Cottage wohnen Menschen, in einem Wolkenkratzer viel mehr.",
  homeKind: (k: string, level: number) => (k === "tower" ? `Wolkenkratzer, ${[0, 10, 30, 60][level] ?? 0} Etagen` : k === "starter" ? "Starterhaus" : "Cottage"),
  peopleN: (v: number) => `${n(v)} ${v === 1 ? "Person" : "Personen"}`,
  homeTable: (h: { starter: number; cottage: number; tower1: number; tower2: number; tower3: number }) =>
    `In einem Starterhaus wohnen ${h.starter}, in einem Cottage ${h.cottage}, in einem Wolkenkratzer ${h.tower1} / ${h.tower2} / ${h.tower3} (10 / 30 / 60 Etagen).`,
  jobTable: "Arbeitsplätze pro Firma",
  farmJobs: "Feld", seaJobs: "Meeresgehege",
  city: (p: number, j: number) => `Die Stadt: ${n(p)} NPC-Bewohner, ${n(j)} Arbeitsplätze`,
  delivered: (u: number, t: number) => `${n(u)} geliefert: ${tide(t)} vor Steuern.`,
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Auftrag nicht gefunden.",
    expired: "Dieser Auftrag ist beendet.",
    filled: "Dieser Auftrag ist schon erfüllt.",
    share: "Du hast deinen Anteil an diesem Auftrag geliefert. Lass etwas für andere Bewohner übrig.",
    cap: "Du hast das heutige Limit für Stadtaufträge erreicht.",
    nothing: "Davon hast du nichts in deinem Lager.",
    units: "Falsche Anzahl an Einheiten.",
    too_little: "Zu wenig zum Auszahlen.",
    action: "Etwas ist schiefgelaufen.",
    network: "Keine Verbindung zum Stadtbüro. Versuch es erneut.",
  },
};
