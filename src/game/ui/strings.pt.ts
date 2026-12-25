import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const pt: UiStrings = {
  network: "Sem conexão com a cidade. Tente de novo.",
  signIn: "Entrar",
  loading: "Carregando…",
  profile: "Perfil",
  myPlots: {
    title: "Meus lotes",
    summary: (plots, districts, built, farms, works, piers) => `${n(plots)} ${plots === 1 ? "lote" : "lotes"} em ${districts} ${districts === 1 ? "distrito" : "distritos"} · ${built} construídos · fazendas: ${farms} · empresas: ${works} · píeres: ${piers}`,
    allOnMap: "Todos no mapa",
    search: "Endereço ou distrito",
    allDistricts: "Todos os distritos",
    filters: { all: "Tudo", empty: "Terreno livre", built: "Construídos", farm: "Fazendas", works: "Empresas", pier: "Píeres" } as Record<string, string>,
    noLand: ["Você ainda não tem terreno. Abra o ", "mapa do mundo", " e compre um lote."] as [string, string, string],
    floors: (f) => `${f} andares`,
    foundation: "Fundação",
    cottage: "Casa",
    access: { private: "privado", public: "público" } as Record<string, string>,
    onMap: "No mapa",
    openPlot: "Abrir o lote",
    noMatch: "Nenhum lote encontrado.",
  },
  invite: {
    title: "Traga um vizinho",
    viaPlay: (handle, gift, reward) => `Compartilhe AquaTerra com um amigo. Quando ele se cadastrar e indicar você, @${handle}, ganha ${n(gift)} Tide na hora. Quando fizer a primeira compra, você ganha ${n(reward)} Tide.`,
    viaLink: (gift, reward) => `Um amigo que entra pelo seu link ganha ${n(gift)} Tide na hora. Quando ele fizer a primeira compra, você ganha ${n(reward)} Tide.`,
    copy: "Copiar convite",
    copied: "Copiado",
    share: "Compartilhar",
    shareText: (handle, gift) => `Venha comigo para AquaTerra World, um mundo de simulação vivo. Baixe o app, cadastre-se e me indique, @${handle}, em Carteira → Traga um vizinho: você ganha ${n(gift)} Tide extra.`,
    shareLink: (gift) => `Venha comigo para AquaTerra World, um mundo de simulação vivo. Cadastre-se pelo meu link e ganhe ${n(gift)} Tide extra:`,
    placeholder: "Quem convidou você? @nome do amigo",
    getGift: "Receber presente",
    gift: (v) => `Presente de boas-vindas: +${n(v)} Tide`,
    invitedBy: (who) => `Convidado por ${who}`,
    stats: (joined, settled, earned) => `Entraram com seu convite: ${n(joined)} · se instalaram: ${n(settled)} · você ganhou: ${n(earned)} Tide`,
    youWereInvited: (who) => ` · você foi convidado por ${who}`,
    errors: {
      not_found: "Nenhum morador com esse nome.",
      self: "Esse é o seu próprio nome.",
      already: "Você já indicou o amigo que o convidou.",
      too_late: "Só é possível indicar um amigo nos seus primeiros dias no mundo.",
      full: "Este amigo já convidou o máximo de vizinhos.",
      disabled: "Os convites estão pausados agora.",
    } as Record<string, string>,
  },
  webPush: {
    title: "Fique por dentro",
    body: "Receba um aviso quando começar um bônus de Tide, a Caravana Estelar chegar ou uma tempestade atingir a costa.",
    turnOn: "Ativar",
    notNow: "Agora não",
    close: "Fechar",
    on: "As notificações estão ativadas. Avisaremos sobre bônus de Tide, a Caravana Estelar e tempestades.",
  },
  plot: {
    workers: "Trabalhadores",
    lives: (people) => `${people} ${people === 1 ? "pessoa mora aqui e trabalha" : "pessoas moram aqui e trabalham"} nas empresas e fazendas do dono.`,
    company: "Empresa",
    buildPier: "Construir um píer",
    materials: "Materiais",
    storeCovers: (v) => `Seu armazém cobre ${n(v)} TIDE.`,
    depot: "O que falta vem do Depósito de Construção, incluído no preço.",
    industry: "Indústria",
    workforce: "Mão de obra e pedidos da cidade",
    jobs: (workers, jobs, pct) => `${workers} de ${jobs} vagas preenchidas · produção ${pct}%`,
    moreHomes: ". Mais casas trazem mais trabalhadores.",
    demolish: (pct) => `A demolição devolve ${pct}% dos materiais e de 1 a 12 ferramentas ao seu armazém.`,
  },
  firstResident: {
    label: "Primeiro morador",
    about: "Uma das primeiras pessoas a se instalar em AquaTerra. Sua primeira compra de Tide traz de presente um Farol NICS para o seu lote.",
    buyNote: "Presente de primeiro morador: sua primeira compra de Tide também traz um Farol NICS para o seu lote (uma vez por morador).",
  },
  promoTitle: (pct) => `Bônus de Tide: +${pct}%`,
  promoToast: (pct, from, to) => `Cada pacote de Tide vem com ${pct}% a mais (${from} → ${to}). Por tempo limitado.`,
  promoGet: "Obter Tide",
  promo: (pct, ends) => `Cada pacote de Tide vem com ${pct}% a mais, somados à sua carteira na compra. Termina em ${ends}.`,
  planet: { loading: "Carregando o planeta…", none: "Nenhum planeta com esse número." },
  notFound: { text: "Página não encontrada", home: "Voltar ao início" },
  state: { ideas: "Ideias para a NICS", rich: "Moradores mais ricos", ideasTitle: "Ideias dos moradores.", ideasBody: "A NICS AI reúne as ideias dos moradores para o mundo e as leva ao Conselho. O Conselho as coloca em votação, e os moradores decidem." },
};
