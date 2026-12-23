import type { CaravanError } from "./api";
import type { CaravanStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export const pt: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Caravana Estelar",
  short: "Caravana",
  merchant: "Zahir al-Najm",
  epithet: "mercador das Estrelas de Âmbar",
  intro:
    "De um mundo além das estrelas, o mercador Zahir al-Najm traz sua caravana pelo Portal Estelar algumas vezes por dia. Ele compra colheitas, pescado das fazendas marinhas, recursos, materiais e bens do Orbit, e paga bem pelo que seu mundo precisa. De seus porões vende lotes raros que você talvez não ache no Mercado da cidade. Fica só por pouco tempo.",
  here: (leaves) => `Zahir está em First Light City · parte em ${span(leaves)}`,
  away: (next, at) => `A caravana está além das estrelas · próxima chegada em ${span(next)} (${clock(at)})`,
  banner: (leaves) => `A Caravana Estelar está na cidade · restam ${span(leaves)}`,
  bannerSoon: (next) => `A Caravana Estelar chega em ${span(next)}`,
  visit: "Visitar a caravana",
  showOnMap: "Mostrar no mapa",
  schedule: "Chegadas de hoje, no seu horário",
  stays: (m) => `Fica ${m} minutos de cada vez.`,
  greeting: ["Paz à sua colheita, amigo. Meus camelos cruzaram sete céus por bens como os seus.", "Ah, um comerciante de First Light! Mostre seu armazém e eu mostrarei o preço das estrelas.", "No meu mundo seu trigo é ouro e seu aço é canção. Venha, vamos negociar."],
  farewell: "Minhas lanternas estão guardadas. Até que as estrelas girem de novo.",
  buys: "Ele compra",
  buysHint: "Os bens que seu mundo mais deseja valem mais. Ele paga com a Reserva de AquaTerra.",
  sells: "Ele vende",
  sellsHint: "Lotes raros de seus porões. Só enquanto durar o estoque.",
  wanted: "Procurado",
  vsReserve: (pct) => (pct >= 0 ? `+${pct}% em relação à Reserva` : `${pct}% em relação à Reserva`),
  youHave: (u) => `Você tem ${n(u)}`,
  wantsLeft: (u) => `Aceita mais ${n(u)}`,
  stockLeft: (u) => `${n(u)} nos porões`,
  soldOut: "Esgotado",
  full: "Ele já tem o bastante",
  sell: "Vender",
  buy: "Comprar",
  all: "Tudo",
  purse: (got, cap) => `Nesta visita ele ainda pode pagar ${tide(Math.max(0, cap - got))} a você (de ${tide(cap)}).`,
  purseCap: (u) => `Com o que resta em sua bolsa nesta visita, ele aceita no máximo ${n(u)}.`,
  taxNote: (pct) => `${pct}% de cada venda a ele e ${pct}% de taxa de importação em cada compra vão para o Tesouro do Estado.`,
  free: (v) => `Tide livre: ${tide(v)}`,
  signIn: "Entre para negociar com o mercador.",
  storehouse: "Seu armazém",
  emptyStore: "Seu armazém está vazio. Primeiro colha um campo ou toque uma empresa.",
  deals: "Seus negócios com a caravana",
  noDeals: "Ainda não há negócios.",
  dealSell: (q, g, net) => `Vendido: ${n(q)} de ${g} · recebeu ${tide(net)}`,
  dealBuy: (q, g, cost) => `Comprado: ${n(q)} de ${g} · pagou ${tide(cost)}`,
  soldToast: (q, g, net, tax) => `Vendido: ${n(q)} de ${g} por ${tide(net)} (imposto de ${tide(tax)} ao Tesouro do Estado)`,
  boughtToast: (q, g, cost, tax) => `Comprado: ${n(q)} de ${g} por ${tide(cost)} + ${tide(tax)} de taxa de importação`,
  traders: (k) => `${n(k)} ${k === 1 ? "morador negociou" : "moradores negociaram"} com ele nesta visita`,
  farm: "Fazendas e mercado",
  errors: {
    session: "Entre novamente.",
    away: "A caravana partiu. Volte na próxima chegada.",
    good: "Ele não negocia isso.",
    units: "Verifique o número de unidades.",
    nothing: "Não há o suficiente no seu armazém.",
    demand: "Nesta visita ele já comprou tudo o que queria deste bem.",
    purse: "Ele já pagou tudo o que podia nesta visita.",
    too_little: "É pouco demais: não chega a um TIDE inteiro.",
    not_sold: "Nesta visita ele não vende este bem.",
    stock: "Esgotado.",
    insufficient: "Tide livre insuficiente (o Tide de boas-vindas é só para terrenos).",
    action: "Algo deu errado.",
    network: "Sem conexão com a caravana. Tente de novo.",
  } satisfies Record<CaravanError, string>,
};
