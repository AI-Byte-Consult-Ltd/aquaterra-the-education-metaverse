import type { NewsStrings } from "./strings";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const pt: NewsStrings = {
  span,
  title: "Notícias do mercado",
  short: "Notícias do mercado",
  intro:
    "O mundo está vivo e seus preços também. Secas, tempestades, descobertas de minério e booms de construção mexem no preço da Reserva dos bens afetados por um a três dias. Tudo acompanha: a venda à Reserva, as rotas de comércio, os contratos de carga e o Depósito de Construção. Venda na alta, segure na baixa.",
  now: "Acontecendo agora",
  quiet: "Dia calmo nos mercados. Um novo evento pode começar na virada do dia.",
  past: "Recentemente",
  ends: (s) => `termina em ${s}`,
  nextDay: (s) => `Próximas notícias em ${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "Preços agora",
  failed: "Sem conexão com a cidade. Tente de novo.",
  kind: {
    drought: { emoji: "🌵", title: "Seca", text: "Campos secos em todo o sul: faltam frutas, verduras e grãos." },
    bumper: { emoji: "🌾", title: "Supersafra", text: "Os celeiros transbordam: frutas, verduras e grãos estão baratos." },
    stormsea: { emoji: "🌊", title: "A tempestade segura os barcos no porto", text: "Mar agitado: peixe, mexilhões e camarão estão raros nas docas." },
    calmsea: { emoji: "🐟", title: "Mar calmo, redes cheias", text: "Longa calmaria e grandes pescarias: os frutos do mar estão baratos." },
    boom: { emoji: "🏗️", title: "Boom da construção", text: "Guindastes por toda parte: tijolos, concreto, aço, vidro e materiais de construção em alta." },
    orestrike: { emoji: "⛏️", title: "Descoberta de minério", text: "Um novo veio rico nas colinas: ferro, cobre e pedra em abundância." },
    goldrush: { emoji: "🪙", title: "Corrida do ouro", text: "Hoje todo mundo quer ouro." },
    oilglut: { emoji: "🛢️", title: "Excesso de petróleo", text: "Os tanques estão cheios: o petróleo está barato." },
    festival: { emoji: "🌷", title: "Festival das flores", text: "A cidade enfeita cada rua: as flores valem muito." },
    frost: { emoji: "❄️", title: "Geada nas plantações", text: "Uma noite fria atingiu o chá e o café." },
    techfair: { emoji: "🤖", title: "Feira de tecnologia", text: "A cidade só fala dos produtos fabricados." },
    timber: { emoji: "🪵", title: "Excesso de madeira", text: "Madeira, argila e areia demais no mercado." },
  } as Record<string, { emoji: string; title: string; text: string }>,
};
