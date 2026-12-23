import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const es: CensusStrings = {
  n,
  span,
  title: "Clasificación de distritos",
  short: "Clasificación de distritos",
  intro:
    "¿Qué distrito tiene más vida? Cada casa en una parcela con dueño trae residentes a la ciudad; cada granja y cada fábrica traen empleos. Cada semana el censo anota la clasificación: los dueños de terrenos del primer distrito y del que más subió se reparten un premio de la Reserva.",
  census: (k) => `Censo n.º ${k}`,
  nextIn: (s) => `Próximo censo en ${s}`,
  prizes: (top, rising) => `🥇 ${n(top)} TIDE para el primer distrito · 🚀 ${n(rising)} TIDE para la mayor subida`,
  lastAwards: "Último censo",
  award: { top: "Primer puesto", rising: "Mayor subida" } as Record<string, string>,
  awardLine: (tide, owners) => `${n(tide)} TIDE para ${owners} ${owners === 1 ? "dueño" : "dueños"} de terrenos`,
  youWon: (all, last) => `Ganaste ${n(all)} TIDE con los censos${last ? ` (${n(last)} la última vez)` : ""}`,
  people: "residentes",
  jobs: "empleos",
  owners: "dueños",
  owned: (p, t) => `${n(p)} / ${n(t)} parcelas con dueño`,
  mine: (k) => `Tienes ${k}`,
  levels: ["Frontera", "Asentamiento", "Pueblo", "Ciudad", "Metrópolis"],
  onlyMine: "Mis distritos",
  all: "Todos los distritos",
  empty: "Ayuda a tu distrito a subir: construye casas, crea granjas y fábricas.",
  toMap: "Buscar terreno en el mapa",
};
