import type { ContestStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

export const pt: ContestStrings = {
  n,
  title: "Copa da Temporada",
  short: "Copa da Temporada",
  kicker: "Entrada grátis · os 3 primeiros ganham",
  headline: "A Copa da Temporada das Marés",
  intro:
    "O primeiro concurso de AquaTerra. Jogue a temporada: cultive, pesque, cave tesouros, viaje, compre e construa terrenos. Cada missão de temporada concluída e cada check-in diário valem XP. No fim da temporada, os três moradores com mais XP ganham TIDE e lotes.",
  endsIn: (s) => `Termina em ${s}`,
  ended: "A temporada terminou. Os vencedores são anunciados em até 3 dias.",
  prize: (tide, plots) => `${n(tide)} TIDE + ${plots} ${plots === 1 ? "lote" : "lotes"}`,
  place: (p) => (p === 1 ? "1º lugar" : p === 2 ? "2º lugar" : "3º lugar"),
  plotNote: (max) => `Lotes do prêmio: o vencedor escolhe qualquer lote de terra livre com preço de até ${n(max)} TIDE.`,
  howTitle: "Como participar",
  how: ["Entre e abra o Passe de Temporada. Faça o check-in diário uma vez e pronto, você está dentro.", "Conclua missões de temporada: colheitas, pescas, passeios na praia, escavações, viagens, compra de lotes, vendas, coleções do museu, tesouros.", "Faça check-in todo dia: cada um soma XP.", "Acompanhe o ranking abaixo. É a mesma lista ao vivo da página do Passe de Temporada."],
  rulesTitle: "Regras",
  rules: ["A participação é grátis. Não é preciso comprar nada para participar nem para ganhar.", "Pontuação = só XP da temporada. O Passe Dourado e o TIDE comprado não somam XP; todas as missões podem ser feitas com os 1,000 TIDE que cada novo morador recebe.", "Empates: vence a patente de carreira mais alta e, depois, quem entrou antes.", "Uma conta por pessoa. As contas da equipe AquaTerra jogam, mas não recebem prêmio: ele passa ao próximo morador. Bots e contas múltiplas são desclassificados.", "Os prêmios saem da Reserva de AquaTerra em até 3 dias após o fim da temporada. São TIDE e lotes do jogo; não há alternativa em dinheiro.", "Os vencedores são anunciados no canal de notícias de AquaTerra e no Threads.", "Google, Apple e Microsoft não patrocinam este concurso nem participam dele."],
  leadersTitle: "Ranking ao vivo",
  noLeaders: "Ninguém fez check-in ainda. Seja o primeiro.",
  xp: (x) => `${n(x)} XP`,
  you: (x) => `Sua pontuação: ${n(x)} XP`,
  toSeason: "Abrir o Passe de Temporada",
  toMap: "Achar terreno no mapa",
  toWallet: "Obter TIDE",
  plotsTitle: "Por que o terreno importa",
  plots:
    "Os lotes são o coração do jogo. Dois lotes comprados concluem uma missão da temporada, cada lote rende 1% do preço por dia, e casas e fazendas nele fazem seu distrito subir no Ranking dos distritos semanal.",
};
