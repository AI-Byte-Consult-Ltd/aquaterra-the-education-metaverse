import type { FreightError } from "./api";
import { bg } from "./strings.bg";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} g ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const it: FreightStrings = {
  n,
  span,
  title: "Trasporto merci cittadino",
  short: "Merci",
  intro:
    "Carichi alla rinfusa in tutto il mondo. Ogni giorno i quartieri pubblicano contratti di trasporto: serve un carico di un bene e pagano più del prezzo della Riserva. Spedisci da un quartiere dove hai un'azienda o una fattoria. Treni e traghetti costano poco ma richiedono una stazione o un porto a entrambe le estremità, quindi vincono gli stabilimenti vicino a binari e banchine.",
  tabs: { contracts: "Contratti", shipments: "Spedizioni" } as Record<string, string>,
  mode: { truck: "Camion", train: "Treno merci", ferry: "Traghetto merci" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} caselle/h · ${rate}% del valore ogni 100 caselle · fino a ${n(max)} unità`,
  needs: { truck: "strade, stessa terra", train: "stazione a entrambe le estremità", ferry: "porto a entrambe le estremità" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `Nuovi contratti tra ${s}`,
  moved: (u: number) => `${n(u)} unità trasportate questa settimana`,
  ship: "Spedisci",
  from: "Da",
  by: "Con",
  units: "Unità",
  noOrigin: "Spedisci da quartieri dove hai un'azienda o una fattoria. Prima creane una in Industria o Fattorie.",
  noRoute: "Nessuna linea da qui: nessuna terra, stazione o porto in comune.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE alla consegna · tariffa ${n(fee)} TIDE · ${h.toFixed(1)} h`,
  have: (u: number) => `ne hai ${n(u)}`,
  full: "Completo",
  today: (k: number, max: number) => `${k}/${max} spedizioni oggi`,
  hubShare: (p: number) => `Il ${p}% della tariffa di treno o traghetto va al proprietario della stazione o del porto da cui spedisci.`,
  shipments: "Le tue spedizioni",
  none: "Ancora nessuna spedizione.",
  arrives: (s: string) => `arriva tra ${s}`,
  arrived: "arrivata",
  paid: (v: number) => `pagati ${n(v)} TIDE`,
  unload: "Scarica e incassa",
  earned: (v: number) => `Profitto dal trasporto: ${n(v)} TIDE`,
  signIn: "Accedi per spedire",
  toast: {
    sent: (h: number, fee: number) => `In viaggio · ${h.toFixed(1)} h · tariffa ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `${k} ${k === 1 ? "spedizione consegnata" : "spedizioni consegnate"} · ${n(v)} TIDE`,
  },
  errors: {
    session: "Accedi di nuovo.",
    not_found: "Quel contratto non c'è più.",
    mode: "Quella linea non collega questi quartieri.",
    origin: "Scegli un quartiere dove hai un'azienda o una fattoria.",
    limit: "Niente più spedizioni per oggi.",
    units: "Quante unità?",
    too_big: "Troppo grande per un carico di questo tipo.",
    full: "Il contratto non ne richiede così tante.",
    insufficient: "TIDE liberi insufficienti per la tariffa.",
    nothing: "Merci insufficienti nel tuo deposito.",
    not_ready: "Non è ancora arrivato niente.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Non ha funzionato.",
    network: "Nessuna connessione con la città. Riprova.",
  } as Record<FreightError, string>,
};
