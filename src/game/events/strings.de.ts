import type { NewsStrings } from "./strings";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} T ${h} Std.` : h ? `${h} Std. ${m} Min.` : `${m} Min.`;
};

export const de: NewsStrings = {
  span,
  title: "Marktnachrichten",
  short: "Marktnachrichten",
  intro:
    "Die Welt lebt, und ihre Preise auch. Dürren, Stürme, Erzfunde und Bauboome bewegen den Reservepreis der betroffenen Waren für ein bis drei Tage. Alles folgt: Verkauf an die Reserve, Handelsrouten, Frachtverträge, das Bauherren-Depot. Verkaufe in eine Spitze, halte durch ein Tief.",
  now: "Gerade los",
  quiet: "Ein ruhiger Tag an den Märkten. Zum Tageswechsel kann ein neues Ereignis beginnen.",
  past: "Kürzlich",
  ends: (s: string) => `endet in ${s}`,
  nextDay: (s: string) => `Nächste Nachrichten in ${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Preise jetzt",
  failed: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  kind: {
    drought: { emoji: "🌵", title: "Dürre", text: "Trockene Felder im ganzen Süden: Obst, Gemüse und Getreide sind knapp." },
    bumper: { emoji: "🌾", title: "Rekordernte", text: "Die Scheunen quellen über: Obst, Gemüse und Getreide sind billig." },
    stormsea: { emoji: "🌊", title: "Sturm hält die Boote im Hafen", text: "Raue See: Fisch, Muscheln und Garnelen sind an den Docks selten." },
    calmsea: { emoji: "🐟", title: "Ruhige See, volle Netze", text: "Eine lange Flaute und große Fänge: Meeresfrüchte sind billig." },
    boom: { emoji: "🏗️", title: "Bauboom", text: "Überall Kräne: Ziegel, Beton, Stahl, Glas und Baumaterialien sind gefragt." },
    orestrike: { emoji: "⛏️", title: "Erzfund", text: "Eine reiche neue Ader in den Hügeln: Eisen, Kupfer und Stein gibt es reichlich." },
    goldrush: { emoji: "🪙", title: "Goldrausch", text: "Heute will jeder Gold." },
    oilglut: { emoji: "🛢️", title: "Ölschwemme", text: "Die Tanks sind voll: Öl ist billig." },
    festival: { emoji: "🌷", title: "Blumenfest", text: "Die Stadt schmückt jede Straße: Blumen verkaufen sich teuer." },
    frost: { emoji: "❄️", title: "Frost auf den Plantagen", text: "Eine kalte Nacht hat Tee und Kaffee getroffen." },
    techfair: { emoji: "🤖", title: "Technikmesse", text: "Hergestellte Waren sind Stadtgespräch." },
    timber: { emoji: "🪵", title: "Holzschwemme", text: "Zu viel Holz, Lehm und Sand auf dem Markt." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};
