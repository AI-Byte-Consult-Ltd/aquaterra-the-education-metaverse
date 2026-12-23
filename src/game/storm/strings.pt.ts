import type { StormError } from "./api";
import type { StormStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const pt: StormStrings = {
  n,
  span,
  title: "Vigia de tempestades",
  short: "Vigia de tempestades",
  intro: (days) => `A cada ${days} dias chega uma tempestade do oceano. A cidade inteira se prepara junta: sacos de areia, quebra-mares, faróis no máximo. Quando ela passa, a Reserva devolve a cada um o que deu, e mais se a cidade resistiu.`,
  heading: (name) => `Tempestade ${name}`,
  heads: (d) => `rumo a ${d}`,
  passesIn: (s) => `passa em ${s}`,
  progress: (p, t) => `${n(p)} / ${n(t)} pontos`,
  helpers: (k) => `${k} ${k === 1 ? "ajudante" : "ajudantes"}`,
  held: "Meta atingida: a cidade resiste!",
  help: "Como você pode ajudar",
  shift: "Fazer um turno",
  shiftDone: "O turno de hoje está feito. Volte amanhã.",
  shiftNote: "Grátis, uma vez por dia.",
  give: "Enviar produtos",
  giveNote: "Do seu armazém. 1 ponto para cada TIDE do preço da Reserva; os produtos vão para o estoque do Estado.",
  fund: "Fundo de defesa",
  fundNote: "TIDE para o Tesouro do Estado, 1 ponto por TIDE.",
  emptyStore: "Seu armazém está vazio.",
  units: "Unidades",
  amount: "TIDE",
  send: "Enviar",
  points: (v) => `+${n(v)} pontos`,
  rewards: "Recompensas",
  rewardList: (pct, tide, top) => [
`A Reserva devolve o que você dá, multiplicado pelo avanço da cidade (até 100%).`,
`Os turnos pagam ${n(tide)} TIDE por ponto do mesmo jeito.`,
`Se a meta for atingida: +${n(pct)}% a mais, e os três que mais ajudaram recebem mais ${top.map(n).join(" / ")} TIDE.`,
`Nada do que você construiu pode ser danificado. Se a meta não for atingida, as recompensas só ficam menores.`,
],
  you: (p) => `Sua ajuda nesta tempestade: ${n(p)} pontos`,
  earned: (v) => `Ganho em tempestades: ${n(v)} TIDE`,
  last: (name, p, place, tide) => `Última tempestade, ${name}: ${n(p)} pontos, ${place}º lugar, ${n(tide)} TIDE`,
  top: "Quem mais ajudou",
  noTop: "Ninguém ajudou ainda. Seja o primeiro.",
  past: "Tempestades passadas",
  pastRow: (p: number, t: number) => `${n(p)} / ${n(t)}`,
  heldShort: "resistiu",
  missedShort: "resistiu em parte",
  paid: (v) => `${n(v)} TIDE pagos`,
  weathered: (k) => `Tempestades superadas: ${k}`,
  signIn: "Entre para ajudar",
  toast: { added: (p) => `+${n(p)} pontos para a cidade` },
  errors: {
    session: "Entre novamente.",
    not_found: "Não encontrado.",
    insufficient: "TIDE livre insuficiente.",
    units: "Quantas unidades?",
    nothing: "Não há bens suficientes no seu armazém.",
    shift_done: "Você já fez um turno hoje.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<StormError, string>,
};
