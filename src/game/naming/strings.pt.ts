import type { LotKind, NamingError } from "./api";
import type { NamingStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h} h ${m} min` : m ? `${m} min ${x} s` : `${x} s`;
};

export const pt: NamingStrings = {
  n,
  span,
  title: "Leilão de nomes",
  short: "Leilão de nomes",
  intro:
    "Coloque seu nome no mapa de AquaTerra World. Todo dia algumas ruas, ilhas e portos vão a leilão por 24 horas. O maior lance ganha o direito de dar ao lugar um nome honorário, mostrado a todos os moradores para sempre. Os endereços não mudam: seu nome fica ao lado deles.",
  raised: (v) => `${n(v)} TIDE arrecadados para o Tesouro do Estado`,
  rules: (hours, step, snipe, lead) => `Cada item fica ${hours} horas em leilão. Um novo lance deve superar o maior em ${step}%. Um lance nos últimos ${snipe} minutos acrescenta ${snipe} minutos. Se alguém superar o seu, seu TIDE volta na hora. Você pode liderar até ${lead} itens ao mesmo tempo. O lance vencedor vai para o Tesouro do Estado.`,
  kinds: { street: "Rua", island: "Ilha", port: "Porto" } as Record<LotKind, string>,
  icons: { street: "🛣️", island: "🏝️", port: "⚓" } as Record<LotKind, string>,
  onSale: "Em leilão agora",
  endsIn: (s) => `termina em ${s}`,
  ending: "encerrando…",
  reserve: (v) => `a partir de ${n(v)} TIDE`,
  top: (v, who) => `${n(v)} TIDE · ${who}`,
  noBids: "Ainda sem lances",
  bids: (k) => `${k} ${k === 1 ? "lance" : "lances"}`,
  youLead: "Você lidera",
  bid: "Dar lance",
  minBid: (v) => `mín. ${n(v)}`,
  showMap: "Ver no mapa",
  free: (v, held) => `Livre: ${n(v)} TIDE${held ? ` · em lances: ${n(held)}` : ""}`,
  buyTide: "Comprar TIDE",
  toName: "Você ganhou! Dê um nome",
  namePh: "Nome honorário (3–28 letras)",
  save: "Dar nome",
  hall: "Salão dos nomes",
  hallEmpty: "Ainda não há nomes. Os primeiros estão sendo conquistados agora.",
  namedBy: (who) => `nomeado por ${who}`,
  waiting: (who) => `vencido por ${who}, nome em breve`,
  clear: "Limpar",
  signIn: "Entre para dar lances",
  honor: (name, who) => `“${name}” · nome honorário de ${who}`,
  toast: {
    bid: (v) => `Lance feito: ${n(v)} TIDE. Boa sorte!`,
    named: (s) => `“${s}” está no mapa.`,
    cleared: "Nome removido.",
  },
  errors: {
    session: "Entre novamente.",
    not_found: "Não encontrado.",
    closed: "Este leilão está encerrado.",
    low: "Seu lance está abaixo do mínimo.",
    limit: "Você já lidera o máximo de itens permitido.",
    insufficient: "TIDE livre insuficiente.",
    name: "Use de 3 a 28 letras, números, espaços, - e ' (sem links nem marcas).",
    named: "Já tem um nome.",
    taken: "Esse nome já está no mapa.",
    forbidden: "Só o Fundador pode fazer isso.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<NamingError, string>,
};
