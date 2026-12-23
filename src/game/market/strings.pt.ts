import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const pt: MarketStrings = {
  title: "Mercado da cidade",
  backToWorld: "Voltar ao mundo",
  intro:
    "Todos os bens de AquaTerra em um só lugar: colheitas, frutos do mar, recursos, materiais de construção e itens fabricados. Os moradores definem seus preços; o preço da Reserva é o mínimo que a cidade sempre paga.",
  stats: (goods, live, traded) => `${n(goods)} bens · ${n(live)} com ordens abertas · ${n(traded)} unidades negociadas em 24 h`,
  all: "Tudo",
  search: "Buscar um bem",
  nothing: "Nada encontrado.",
  reserve: "Reserva",
  bid: "Compram por",
  ask: "Vendem por",
  last: "Último",
  noOffers: "Ainda sem ofertas",
  youHave: (u) => `Você tem ${n(u)}`,
  spread: (pct) => `diferença ${pct.toFixed(0)}%`,
  pick: "Escolha um bem para ver o livro de ordens e negociar.",
  book: "Livro de ordens",
  emptyBook: (price) => `Ninguém negocia este bem ainda. Seja o primeiro: uma oferta perto do preço da Reserva (${price} TIDE) é justa para os dois lados.`,
  bestAsk: "Comprar pela melhor oferta",
  bestBid: "Vender pela melhor procura",
  atReserve: "Usar o preço da Reserva",
  receive: (v, tax) => `Você recebe cerca de ${p2(v)} TIDE após ${tax}% de imposto`,
  signIn: "Entre para negociar",
  sellAll: (u) => `Tudo: ${n(u)}`,
  more: "Mais mercados",
  tide: "Bolsa de Tide",
  tideNote: "Comprar ou vender TIDE",
  realty: "Imobiliária",
  realtyNote: "Terrenos e casas",
  caravan: "Caravana Estelar",
  caravanNote: "Bens raros",
  farm: "Fazendas",
  farmNote: "Plante o seu",
  heritage: "Porto do Patrimônio",
  heritageNote: "Trocar NFTs antigos",
};
