import { bg } from "./strings.bg";
import type { MindStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const millions = (p: number) => `${(p / 1e6).toFixed(1)} M`;

export const it: MindStrings = {
  title: "Mente della città",
  short: "Mente",
  backToWorld: "Torna al mondo",
  intro:
    "NICS AI ha una sola mente: NICS Language, un modello costruito da zero nel laboratorio NICS, con la propria architettura, il proprio tokenizer e i propri pesi. Cresce nel laboratorio. AquaTerra ne riceve versioni numerate e ti risponde con esse sul proprio server (i pesi non lo lasciano mai), e ciò che i cittadini le insegnano qui (con il loro consenso) torna nel suo addestramento.",
  liveTitle: "Versione in città",
  noLive: "Nessuna versione ha ancora superato l'esame della città. Finché non succede, NICS AI risponde con frasi preparate riempite con numeri reali, mai con testo non verificato.",
  version: (v: number) => `Versione ${v}`,
  step: (s: number) => `addestrata per ${n(s)} passi`,
  params: (p: number) => `${millions(p)} parametri`,
  exam: (passed: number, total: number) => `esame: ${n(passed)} risposte superate su ${n(total)}`,
  examNone: "non ancora esaminata",
  experimental: "Versione sperimentale, sta ancora imparando",
  experimentalNote: "Questa versione è andata in linea prima di superare l'esame, di proposito: l'esperimento è far vedere ai cittadini la mente mentre cresce. Le sue risposte possono essere goffe o fuori tema. La città rimuove comunque ogni frase con numeri propri, link o markup.",
  experimentalTry: "Versione sperimentale, sta ancora imparando: le risposte possono essere goffe o fuori tema.",
  failedExperimental: "Stavolta niente di sicuro da mostrare: ogni frase aveva numeri propri, link o markup, quindi la città l'ha trattenuta.",
  busy: "La Mente della città sta rispondendo ad altri cittadini. Riprova tra un minuto.",
  examRule: (min: number) => `Una versione va in linea solo quando almeno il ${Math.round(min * 100)}% delle sue risposte d'esame supera i controlli della città: solo le etichette dei fatti, nessun numero proprio, nessun link.`,
  releasesTitle: "Versioni dal laboratorio",
  noReleases: "Il laboratorio non ha ancora inviato una versione.",
  status: { shadow: "in ombra", live: "in linea", retired: "ritirata", experimental: "in linea, sperimentale" } as Record<string, string>,
  dataTitle: "Cosa restituisce la città",
  dataNote:
    "Si condividono solo le righe dei cittadini che hanno acconsentito, senza nomi né email. Le righe valutate 👎, le domande ripetute e le raffiche di un solo residente vengono trattenute, così nessuno può avvelenare la mente.",
  consenting: "Cittadini che condividono",
  lines: "Righe di dialogo",
  week: "Questa settimana",
  sent: "Inviate al laboratorio",
  dropped: "Trattenute dalle regole di sicurezza",
  lastFetch: (d: string | null) => (d ? `Ultima raccolta del laboratorio: ${new Date(d).toUTCString()}` : "Il laboratorio non ha ancora raccolto."),
  tryTitle: "Parla con la versione in linea",
  tryNote: "La Mente della città pensa sul server della città e restituisce solo la risposta verificata.",
  signIn: "Accedi per parlare con la Mente della città.",
  ready: "Scegli una domanda e chiedi.",
  ask: "Chiedi",
  thinking: "Sta pensando",
  tooMany: "Abbastanza domande per quest'ora. Torna più tardi.",
  failedCheck: "Questa risposta non ha superato i controlli della città, quindi non viene mostrata. Il laboratorio vedrà che questa versione deve ancora imparare.",
  loadError: "La Mente della città non ha potuto rispondere ora. Riprova più tardi.",
  sample: "Qui si usano numeri di esempio, non i tuoi dati.",
  growTitle: "Come cresce la mente",
  grow: [
    "Il laboratorio addestra NICS Language sui propri computer e invia qui una versione numerata.",
    "Il gioco esamina ogni versione con i propri controlli prima che un cittadino ne veda una parola.",
    "Le tue conversazioni, leggi e missioni (con consenso) tornano al laboratorio per la versione successiva.",
    "Prossimamente: mining per la Mente. Il tuo dispositivo aiuterà il laboratorio ad addestrare lo stesso modello e guadagnerà Tide per il lavoro verificato.",
  ],
  offline: "I registri della Mente della città non sono disponibili in questo momento.",
};
