import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const pt: CensusStrings = {
  n,
  span,
  title: "Ranking dos distritos",
  short: "Ranking dos distritos",
  intro:
    "Qual distrito tem mais vida? Cada casa em um lote com dono traz moradores para a cidade; cada fazenda e fábrica trazem empregos. Toda semana o censo registra o ranking: os donos de terrenos do primeiro distrito e do que mais subiu dividem um prêmio da Reserva.",
  census: (k) => `Censo nº ${k}`,
  nextIn: (s) => `Próximo censo em ${s}`,
  prizes: (top, rising) => `🥇 ${n(top)} TIDE para o primeiro distrito · 🚀 ${n(rising)} TIDE para a maior subida`,
  lastAwards: "Último censo",
  award: { top: "Primeiro lugar", rising: "Maior subida" } as Record<string, string>,
  awardLine: (tide, owners) => `${n(tide)} TIDE para ${owners} ${owners === 1 ? "dono" : "donos"} de terrenos`,
  youWon: (all, last) => `Você ganhou ${n(all)} TIDE com os censos${last ? ` (${n(last)} na última vez)` : ""}`,
  people: "moradores",
  jobs: "empregos",
  owners: "donos",
  owned: (p, t) => `${n(p)} / ${n(t)} lotes com dono`,
  mine: (k) => `Você tem ${k}`,
  levels: ["Fronteira", "Povoado", "Vila", "Cidade", "Metrópole"],
  onlyMine: "Meus distritos",
  all: "Todos os distritos",
  empty: "Ajude seu distrito a subir: construa casas, crie fazendas e fábricas.",
  toMap: "Achar terreno no mapa",
};
