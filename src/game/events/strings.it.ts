import { bg } from "./strings.bg";
import type { NewsStrings } from "./strings";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} g ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const it: NewsStrings = {
  span,
  title: "Notizie dal mercato",
  short: "Notizie dal mercato",
  intro:
    "Il mondo è vivo, e lo sono anche i suoi prezzi. Siccità, tempeste, scoperte di minerali e boom edilizi spostano il prezzo della Riserva dei beni che toccano, per uno o tre giorni. Tutto segue: vendite alla Riserva, rotte commerciali, contratti di trasporto, il Deposito dei costruttori. Vendi nei picchi, tieni nei crolli.",
  now: "In corso",
  quiet: "Una giornata tranquilla sui mercati. Un nuovo evento può iniziare al cambio del giorno.",
  past: "Di recente",
  ends: (s: string) => `finisce tra ${s}`,
  nextDay: (s: string) => `Prossime notizie tra ${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Prezzi attuali",
  failed: "Nessuna connessione con la città. Riprova.",
  kind: {
    drought: { emoji: "🌵", title: "Siccità", text: "Campi secchi in tutto il sud: frutta, verdura e cereali scarseggiano." },
    bumper: { emoji: "🌾", title: "Raccolto record", text: "I granai traboccano: frutta, verdura e cereali costano poco." },
    stormsea: { emoji: "🌊", title: "La tempesta tiene le barche in porto", text: "Mare agitato: pesce, cozze e gamberi sono rari sulle banchine." },
    calmsea: { emoji: "🐟", title: "Mare calmo, reti piene", text: "Una lunga bonaccia e grandi pescate: i frutti di mare costano poco." },
    boom: { emoji: "🏗️", title: "Boom edilizio", text: "Gru ovunque: mattoni, cemento, acciaio, vetro e materiali da costruzione sono richiesti." },
    orestrike: { emoji: "⛏️", title: "Scoperta di minerali", text: "Una nuova ricca vena sulle colline: ferro, rame e pietra abbondano." },
    goldrush: { emoji: "🪙", title: "Corsa all'oro", text: "Oggi tutti vogliono oro." },
    oilglut: { emoji: "🛢️", title: "Eccesso di petrolio", text: "Serbatoi pieni: il petrolio costa poco." },
    festival: { emoji: "🌷", title: "Festa dei fiori", text: "La città decora ogni strada: i fiori si vendono cari." },
    frost: { emoji: "❄️", title: "Gelo sulle piantagioni", text: "Una notte fredda ha colpito tè e caffè." },
    techfair: { emoji: "🤖", title: "Fiera della tecnologia", text: "In città non si parla che di beni artigianali." },
    timber: { emoji: "🪵", title: "Eccesso di legname", text: "Troppo legno, argilla e sabbia sul mercato." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};
