import type { MarketStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const p2 = (v: number) => v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export const es: MarketStrings = {
  title: "Mercado de la ciudad",
  backToWorld: "Volver al mundo",
  intro:
    "Todos los bienes de AquaTerra en un solo lugar: cosechas, productos del mar, recursos, materiales de construcción y artículos fabricados. Los residentes fijan sus precios; el precio de la Reserva es el mínimo que la ciudad siempre paga.",
  stats: (goods, live, traded) => `${n(goods)} bienes · ${n(live)} con órdenes abiertas · ${n(traded)} unidades negociadas en 24 h`,
  all: "Todo",
  search: "Buscar un bien",
  nothing: "No hay coincidencias.",
  reserve: "Reserva",
  bid: "Compran a",
  ask: "Venden a",
  last: "Último",
  noOffers: "Aún no hay ofertas",
  youHave: (u) => `Tienes ${n(u)}`,
  spread: (pct) => `diferencia ${pct.toFixed(0)}%`,
  pick: "Elige un bien para ver su libro de órdenes y comerciar.",
  book: "Libro de órdenes",
  emptyBook: (price) => `Nadie comercia aún con este bien. Sé el primero: una oferta cercana al precio de la Reserva (${price} TIDE) es justa para ambas partes.`,
  bestAsk: "Comprar a la mejor oferta",
  bestBid: "Vender a la mejor demanda",
  atReserve: "Usar el precio de la Reserva",
  receive: (v, tax) => `Recibes unos ${p2(v)} TIDE tras un ${tax}% de impuesto`,
  signIn: "Inicia sesión para comerciar",
  sellAll: (u) => `Todo: ${n(u)}`,
  more: "Más mercados",
  tide: "Bolsa de Tide",
  tideNote: "Comprar o vender TIDE",
  realty: "Inmobiliaria",
  realtyNote: "Terrenos y casas",
  caravan: "Caravana Estelar",
  caravanNote: "Bienes raros",
  farm: "Granjas",
  farmNote: "Cultiva lo tuyo",
  heritage: "Puerto del Patrimonio",
  heritageNote: "Canjear NFT antiguos",
};
