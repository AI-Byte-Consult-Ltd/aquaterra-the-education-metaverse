import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} T ${h} Std.` : h ? `${h} Std. ${m} Min.` : `${m} Min.`;
};

export const de: SeasonStrings = {
  n,
  days,
  title: "Saisons",
  short: "Saisonpass",
  seasonName: (k: string) => `Saison ${({ tides: "der Gezeiten", embers: "der Glut", bloom: "der Blüte", stars: "der Sterne", harvest: "der Ernte", storms: "der Stürme", lanterns: "der Laternen", frost: "des Frosts" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s: number) => `Saison ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Jede Saison stellt die Stadt Missionen. Farmen, fischen, am Strand spazieren, Schätze suchen, reisen und bauen: Alles, was du wirklich tust, zählt. Sammle XP, steige 20 Stufen auf und hol dir Belohnungen. Mit dem Gold-Pass zahlt jede Stufe mehr, dazu NICS-Relikte.",
  signIn: "Melde dich an, um die Saison zu spielen",
  endsIn: (s: string) => `Endet in ${s}`,
  level: (l: number, max: number) => `Stufe ${l} / ${max}`,
  xp: (x: number) => `${n(x)} XP`,
  toNext: (x: number) => `${n(x)} XP bis zur nächsten Stufe`,
  maxed: "Höchste Stufe erreicht",
  checkin: (xp: number) => `Täglicher Check-in · +${xp} XP`,
  checkedIn: "Heute eingecheckt",
  checkins: (c: number) => `${c} ${c === 1 ? "Check-in" : "Check-ins"} diese Saison`,
  claimAll: (k: number) => `${k} ${k === 1 ? "Belohnung" : "Belohnungen"} abholen`,
  nothingToClaim: "Keine Belohnungen offen",
  gold: "Gold-Pass",
  goldOwned: "Gold-Pass aktiv",
  buyGold: (p: number) => `Gold-Pass holen · ${n(p)} TIDE`,
  goldNote: "Mehr TIDE auf jeder Stufe und NICS-Relikte auf den Stufen 10 und 20. Rechnet sich, wenn du die Spitze erreichst.",
  trackFree: "Gratis",
  trackGold: "Gold",
  rewardFind: { rare: "seltener Fund", relic: "NICS-Relikt" } as Record<string, string>,
  missionsTitle: "Saisonmissionen",
  missions: {
    harvest: "Ernte deine Felder",
    haul: "Bring Fänge aus dem Meer ein",
    comb: "Spazier am Strand",
    dig: "Grab bei der Schatzsuche",
    travel: "Bereise die Welt",
    plot: "Kauf Landgrundstücke",
    reserve: "Verkauf Ernte an die Reserve",
    set: "Vervollständige ein Museumsset",
    treasure: "Finde einen Schatz von NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Erledigt",
  go: "Los",
  leadersTitle: "Saisonspitze",
  noLeaders: "Check ein, um in die Saisontabelle zu kommen.",
  checkinToast: (xp: number) => `Eingecheckt: +${xp} XP`,
  passToast: "Gold-Pass aktiv. Viel Spaß in der Saison!",
  claimToast: (k: number, tide: number) => `${k} ${k === 1 ? "Belohnung" : "Belohnungen"} abgeholt: +${n(tide)} TIDE`,
  findToast: (k: number) => `und ${k} ${k === 1 ? "Fund" : "Funde"} für deine Museumskiste`,
  errors: {
    session: "Bitte melde dich erneut an.",
    done: "Du hast heute schon eingecheckt.",
    owned: "Du hast diese Saison schon den Gold-Pass.",
    insufficient: "Nicht genug freie TIDE.",
    nothing: "Noch keine Belohnungen offen.",
    busy: "Einen Moment, versuch es erneut.",
    treasury_empty: "Die Reserve ist gerade leer.",
    action: "Etwas ist schiefgelaufen.",
    network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  },
};
