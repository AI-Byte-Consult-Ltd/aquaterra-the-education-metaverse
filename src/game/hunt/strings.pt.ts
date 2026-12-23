import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s % 60} s`;
};

export const pt: HuntStrings = {
  n,
  dur,
  title: "Caça ao tesouro da NICS",
  short: "Caça ao tesouro",
  intro:
    "A NICS escondeu um tesouro em um lote da cidade. Compre um bilhete, viaje até o distrito e cave. Cada escavação diz o quanto você está perto e aponta o caminho. Quem desenterrar primeiro leva todo o fundo de prêmios e uma relíquia rara da NICS para o Museu do Mar.",
  signIn: "Entre para participar da caça",
  hiddenIn: "O tesouro está escondido em",
  prize: "Prêmio",
  pool: (pool, base) => `${n(pool)} dos bilhetes + ${n(base)} da Reserva`,
  endsIn: (s) => `Termina em ${s}`,
  nextIn: (s) => `Próxima caça em ${s}`,
  hunters: (h, d) => `${h} ${h === 1 ? "caçador" : "caçadores"} · ${d} ${d === 1 ? "escavação" : "escavações"}`,
  ticket: (price, digs) => `Comprar um bilhete · ${n(price)} TIDE · ${digs} escavações`,
  tickets: (have, max) => `Bilhetes ${have}/${max}`,
  digsLeft: (d) => `${d === 1 ? "Resta 1 escavação" : `Restam ${d} escavações`}`,
  free: (v) => `${n(v)} TIDE livres`,
  youAreIn: (d) => `Você está em ${d}`,
  away: (d) => `Viaje a ${d} para cavar`,
  goThere: "Ir até lá no mapa",
  tapPlot: "Toque em um lote no mapa para escolher onde cavar.",
  dig: "Cavar aqui",
  plotNo: (id) => `Lote #${id}`,
  heat: { found: "Tesouro!", hot: "Muito perto", warm: "Perto", cool: "Longe", cold: "Muito longe" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "norte", ne: "nordeste", e: "leste", se: "sudeste", s: "sul", sw: "sudoeste", w: "oeste", nw: "noroeste", "": "" } as Record<string, string>,
  digToast: (heat, dir) => (dir ? `${heat}: vá para o ${dir}` : heat),
  foundToast: (prize) => `Você achou o tesouro da NICS! +${n(prize)} TIDE`,
  relic: (name) => `e uma relíquia da NICS: ${name}`,
  ticketToast: "Bilhete comprado. Boa sorte!",
  wonBy: (name) => `Encontrado por ${name}`,
  notFound: "Ninguém achou desta vez. O fundo fica para a próxima caça.",
  legend: "Suas escavações",
  others: "Cavado por outros",
  winnersTitle: "Quem achou tesouros",
  noWinners: "Nenhum tesouro encontrado ainda. Seja o primeiro.",
  yourWins: (w) => `Você achou ${w} ${w === 1 ? "tesouro" : "tesouros"}`,
  rulesTitle: "Como funciona",
  rules: (r) => [`Um bilhete custa ${n(r.ticket)} TIDE e dá ${r.digs} escavações. Até ${r.maxTickets} bilhetes por caça. O dinheiro dos bilhetes vai para o fundo de prêmios.`, "Você só pode cavar no distrito onde está. Viaje até lá primeiro.", "As dicas vão de muito perto a muito longe. A seta aponta para o tesouro. O norte fica em cima.", `Quem achar ganha o fundo mais ${n(r.base)} TIDE da Reserva e uma relíquia rara da NICS. Uma caça dura ${r.hours} horas; se ninguém achar o tesouro, o fundo vai para a próxima.`],
  relics: { prism: "Prisma NICS", seed: "Semente NICS" } as Record<string, string>,
  errors: {
    session: "Entre novamente.",
    closed: "Esta caça acabou. A próxima começa em breve.",
    limit: "Você já tem o máximo de bilhetes para esta caça.",
    insufficient: "TIDE livre insuficiente.",
    not_found: "Escolha um lote de terra do distrito da caça.",
    away: "Viaje primeiro ao distrito da caça.",
    no_digs: "Não restam escavações. Compre um bilhete.",
    dug: "Você já cavou aí.",
    busy: "Um momento, tente de novo.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Algo deu errado.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } satisfies Record<HuntError, string>,
};
