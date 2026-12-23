import type { SeasonError } from "./api";
import type { SeasonStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const days = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const pt: SeasonStrings = {
  n,
  days,
  title: "Temporadas",
  short: "Passe de Temporada",
  seasonName: (k) => `Temporada ${({ tides: "das Marés", embers: "das Brasas", bloom: "das Flores", stars: "das Estrelas", harvest: "da Colheita", storms: "das Tempestades", lanterns: "das Lanternas", frost: "da Geada" } as Record<string, string>)[k] ?? k}`,
  seasonNo: (s) => `Temporada ${s}`,
  seasonIcon: { tides: "🌊", embers: "🔥", bloom: "🌸", stars: "✨", harvest: "🌾", storms: "⛈️", lanterns: "🏮", frost: "❄️" } as Record<string, string>,
  intro:
    "Toda temporada a cidade define missões. Plante, pesque, caminhe pela praia, cace tesouros, viaje e construa: tudo o que você faz de verdade conta. Ganhe XP, suba 20 níveis e resgate recompensas. Com o Passe Dourado cada nível paga mais, além de relíquias da NICS.",
  signIn: "Entre para jogar a temporada",
  endsIn: (s) => `Termina em ${s}`,
  level: (l, max) => `Nível ${l} / ${max}`,
  xp: (x) => `${n(x)} XP`,
  toNext: (x) => `${n(x)} XP para o próximo nível`,
  maxed: "Nível máximo alcançado",
  checkin: (xp) => `Check-in diário · +${xp} XP`,
  checkedIn: "Check-in de hoje feito",
  checkins: (c) => `${c} ${c === 1 ? "check-in" : "check-ins"} nesta temporada`,
  claimAll: (k) => `Resgatar ${k} ${k === 1 ? "recompensa" : "recompensas"}`,
  nothingToClaim: "Nenhuma recompensa esperando",
  gold: "Passe Dourado",
  goldOwned: "Passe Dourado ativo",
  buyGold: (p) => `Obter o Passe Dourado · ${n(p)} TIDE`,
  goldNote: "Mais TIDE em cada nível e relíquias da NICS nos níveis 10 e 20. Compensa quando você chega ao topo.",
  trackFree: "Grátis",
  trackGold: "Ouro",
  rewardFind: { rare: "Achado raro", relic: "relíquia da NICS" } as Record<string, string>,
  missionsTitle: "Missões da temporada",
  missions: {
    harvest: "Colha seus campos",
    haul: "Traga pescas do mar",
    comb: "Caminhe pela praia",
    dig: "Cave na caça ao tesouro",
    travel: "Viaje pelo mundo",
    plot: "Compre lotes",
    reserve: "Venda colheitas à Reserva",
    set: "Complete um conjunto do museu",
    treasure: "Encontre um tesouro da NICS",
  } as Record<string, string>,
  missionIcon: { harvest: "🌾", haul: "🎣", comb: "🐚", dig: "⛏️", travel: "🚆", plot: "🏡", reserve: "🏛️", set: "🖼️", treasure: "💎" } as Record<string, string>,
  missionLink: { harvest: "/farm", haul: "/sea", comb: "/sea", dig: "/hunt", travel: "/world", plot: "/world", reserve: "/farm", set: "/sea", treasure: "/hunt" } as Record<string, string>,
  done: "Pronto",
  go: "Ir",
  leadersTitle: "Líderes da temporada",
  noLeaders: "Faça o check-in para entrar na tabela da temporada.",
  checkinToast: (xp) => `Check-in feito: +${xp} XP`,
  passToast: "Passe Dourado ativo. Aproveite a temporada!",
  claimToast: (k, tide) => `${k} ${k === 1 ? "recompensa resgatada" : "recompensas resgatadas"}: +${n(tide)} TIDE`,
  findToast: (k) => `e ${k} ${k === 1 ? "Achado" : "Achados"} para sua caixa do museu`,
  errors: {
    session: "Entre novamente.",
    done: "Você já fez check-in hoje.",
    owned: "Você já tem o Passe Dourado nesta temporada.",
    insufficient: "TIDE livre insuficiente.",
    nothing: "Ainda não há recompensas esperando.",
    busy: "Um momento, tente de novo.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Algo deu errado.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } satisfies Record<SeasonError, string>,
};
