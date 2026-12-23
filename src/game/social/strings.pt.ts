import type { SocialError } from "./api";
import type { SocialStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "agora" : s < 3600 ? `${Math.floor(s / 60)} min` : s < 86400 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 86400)} d`;
};

export const pt: SocialStrings = {
  n,
  ago,
  title: "Praça da cidade",
  short: "Praça da cidade",
  intro:
    "Conheça seus vizinhos. Converse no chat da cidade ou na sala do seu distrito, visite lotes, assine os livros de visitas e curta os lugares de que mais gosta.",
  tabs: { chat: "Chat", visit: "Visitar e assinar", mine: "Meu livro de visitas" } as Record<string, string>,
  city: "Cidade inteira",
  district: (d: string) => d,
  placeholder: "Diga algo gentil…",
  send: "Enviar",
  noMessages: "Ainda não há mensagens. Comece a conversa.",
  report: "Denunciar",
  reported: "Denunciado",
  remove: "Excluir",
  chatRules: (max) => `Só texto, até ${max} caracteres, sem links. Três denúncias ocultam uma mensagem.`,
  visitIntro: (tide, per) => `Visite lotes do seu distrito e assine os livros de visitas: o dono recebe ${n(tide)} TIDE da Reserva por assinatura. Até ${per} assinaturas por dia.`,
  signsToday: (k, max) => `${k}/${max} assinaturas hoje`,
  notePh: "Deixe um recado",
  sign: "Assinar",
  signed: "Assinado hoje",
  likes: (k: number) => `${n(k)}`,
  visits: (k) => `${n(k)} visitas`,
  owner: (o) => `de ${o}`,
  popular: "Lotes mais curtidos",
  noPopular: "Ainda sem curtidas.",
  nothingToVisit: "Ainda não há lotes de vizinhos para visitar aqui.",
  mineIntro: (v, l) => `${n(v)} visitantes · ${n(l)} curtidas nos seus lotes`,
  noGuests: "Ninguém assinou seus livros de visitas ainda.",
  myPlots: "Seus lotes",
  signIn: "Entre para participar",
  toast: { signed: "Assinado. O dono vai ver.", liked: "Curtido", unliked: "Curtida removida", reported: "Obrigado, denúncia enviada." },
  errors: {
    session: "Entre novamente.",
    not_found: "Não encontrado.",
    own: "Esse é o seu próprio lote.",
    limit: "Sem mais assinaturas hoje.",
    link: "Links não são permitidos.",
    empty: "Escreva algo primeiro.",
    slow: "Vá um pouco mais devagar.",
    signed: "Você já assinou hoje.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<SocialError, string>,
};
