import type { SeasonError } from "./api";
import { bg } from "./strings.bg";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} g ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const it: SeasonStrings = {
  n,
  days,
  title: "Stagioni",
  short: "Pass stagionale",
  seasonName: (k: string) => `Stagione ${({ tides: "delle Maree", embers: "delle Braci", bloom: "della Fioritura", stars: "delle Stelle", harvest: "del Raccolto", storms: "delle Tempeste", lanterns: "delle Lanterne", frost: "del Gelo" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s: number) => `Stagione ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Ogni stagione la città assegna missioni. Coltiva, pesca, passeggia sulla riva, cerca tesori, viaggia e costruisci: conta tutto ciò che fai davvero. Guadagna XP, sali 20 livelli e riscuoti ricompense. Con il Pass Oro ogni livello paga di più, più reliquie NICS.",
  signIn: "Accedi per giocare la stagione",
  endsIn: (s: string) => `Termina tra ${s}`,
  level: (l: number, max: number) => `Livello ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `${n(x)} XP al prossimo livello`,
  maxed: "Livello massimo raggiunto",
  checkin: (xp: number) => `Check-in giornaliero · +${xp} XP`,
  checkedIn: "Check-in fatto oggi",
  checkins: (c: number) => `${c} check-in in questa stagione`,
  claimAll: (k: number) => `Riscuoti ${k} ${k === 1 ? "ricompensa" : "ricompense"}`,
  nothingToClaim: "Nessuna ricompensa in attesa",
  gold: "Pass Oro",
  goldOwned: "Pass Oro attivo",
  buyGold: (p: number) => `Ottieni il Pass Oro · ${n(p)} TIDE`,
  goldNote: "Più TIDE a ogni livello e reliquie NICS ai livelli 10 e 20. Si ripaga quando arrivi in cima.",
  trackFree: "Gratis",
  trackGold: "Oro",
  rewardFind: { rare: "Reperto raro", relic: "reliquia NICS" } as Record<string, string>,
  missionsTitle: "Missioni di stagione",
  missions: {
    harvest: "Raccogli dai tuoi campi",
    haul: "Porta a casa pescate dal mare",
    comb: "Passeggia sulla riva",
    dig: "Scava nella caccia al tesoro",
    travel: "Viaggia per il mondo",
    plot: "Compra lotti di terreno",
    reserve: "Vendi raccolti alla Riserva",
    set: "Completa una collezione del museo",
    treasure: "Trova un tesoro di NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Fatto",
  go: "Vai",
  leadersTitle: "Leader della stagione",
  noLeaders: "Fai il check-in per entrare nella classifica della stagione.",
  checkinToast: (xp: number) => `Check-in fatto: +${xp} XP`,
  passToast: "Pass Oro attivo. Goditi la stagione!",
  claimToast: (k: number, tide: number) => `${k} ${k === 1 ? "ricompensa riscossa" : "ricompense riscosse"}: +${n(tide)} TIDE`,
  findToast: (k: number) => `e ${k} ${k === 1 ? "Reperto" : "Reperti"} per la tua teca del museo`,
  errors: {
    session: "Accedi di nuovo.",
    done: "Hai già fatto il check-in oggi.",
    owned: "Hai già il Pass Oro in questa stagione.",
    insufficient: "TIDE liberi insufficienti.",
    nothing: "Ancora nessuna ricompensa in attesa.",
    busy: "Un momento, riprova.",
    treasury_empty: "La Riserva è vuota in questo momento.",
    action: "Qualcosa è andato storto.",
    network: "Nessuna connessione con la città. Riprova.",
  } satisfies Record<SeasonError, string>,
};
