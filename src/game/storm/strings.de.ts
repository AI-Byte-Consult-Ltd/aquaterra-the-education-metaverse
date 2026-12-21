import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} T ${h} Std.` : h ? `${h} Std. ${m} Min.` : `${m} Min.`;
};

export const de: StormStrings = {
  n,
  span,
  title: "Sturmwache",
  short: "Sturmwache",
  intro: (days: number) =>
    `Alle ${days} Tage zieht ein Sturm vom Ozean heran. Die ganze Stadt bereitet sich gemeinsam vor: Sandsäcke, Deiche, Leuchttürme auf voller Kraft. Wenn er vorbei ist, zahlt die Reserve allen zurück, was sie gegeben haben, und mehr, wenn die Stadt standgehalten hat.`,
  heading: (name: string) => `Sturm ${name}`,
  heads: (d: string) => `zieht auf ${d} zu`,
  passesIn: (s: string) => `zieht vorbei in ${s}`,
  progress: (p: number, t: number) => `${n(p)} / ${n(t)} Punkte`,
  helpers: (k: number) => `${k} ${k === 1 ? "Helfer" : "Helfer"}`,
  held: "Ziel erreicht: Die Stadt hält stand!",
  help: "So kannst du helfen",
  shift: "Eine Schicht arbeiten",
  shiftDone: "Schicht für heute erledigt. Komm morgen wieder.",
  shiftNote: "Kostenlos, einmal am Tag.",
  give: "Waren schicken",
  giveNote: "Aus deinem Lager. 1 Punkt für jede TIDE Reservepreis; die Waren gehen in den Staatsbestand.",
  fund: "Verteidigungsfonds",
  fundNote: "TIDE an die Staatskasse, 1 Punkt pro TIDE.",
  emptyStore: "Dein Lager ist leer.",
  units: "Einheiten",
  amount: "TIDE",
  send: "Senden",
  points: (v: number) => `+${n(v)} Punkte`,
  rewards: "Belohnungen",
  rewardList: (pct: number, tide: number, top: number[]) => [
    `Was du gibst, kommt aus der Reserve zurück, mal dem Fortschritt der Stadt (bis 100%).`,
    `Schichten zahlen ${n(tide)} TIDE pro Punkt auf dieselbe Weise.`,
    `Wird das Ziel erreicht: +${n(pct)}% obendrauf, und die drei größten Helfer bekommen ${top.map(n).join(" / ")} TIDE mehr.`,
    `Nichts, was du gebaut hast, kann beschädigt werden. Ein verfehltes Ziel bedeutet nur kleinere Belohnungen.`,
  ],
  you: (p: number) => `Deine Hilfe in diesem Sturm: ${n(p)} Punkte`,
  earned: (v: number) => `Mit Stürmen verdient: ${n(v)} TIDE`,
  last: (name: string, p: number, place: number, tide: number) => `Letzter Sturm ${name}: ${n(p)} Punkte, Platz ${place}, ${n(tide)} TIDE`,
  top: "Größte Helfer",
  noTop: "Noch hat niemand geholfen. Sei der Erste.",
  past: "Vergangene Stürme",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "standgehalten",
  missedShort: "teilweise standgehalten",
  paid: (v: number) => `${n(v)} TIDE ausgezahlt`,
  weathered: (k: number) => `Überstandene Stürme: ${k}`,
  signIn: "Melde dich an, um zu helfen",
  toast: { added: (p: number) => `+${n(p)} Punkte für die Stadt` },
  errors: {
    session: "Bitte melde dich erneut an.",
    not_found: "Nicht gefunden.",
    insufficient: "Nicht genug freie TIDE.",
    units: "Wie viele?",
    nothing: "Nicht genug Waren in deinem Lager.",
    shift_done: "Du hast heute schon eine Schicht gearbeitet.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Das hat nicht geklappt.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  } as Record<StormError, string>,
};
