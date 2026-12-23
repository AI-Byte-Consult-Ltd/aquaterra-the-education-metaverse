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
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });

export const es: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Caravana Estelar",
  short: "Caravana",
  merchant: "Zahir al-Najm",
  epithet: "mercader de las Estrellas de Ámbar",
  intro:
    "Desde un mundo más allá de las estrellas, el mercader Zahir al-Najm trae su caravana por la Puerta Estelar varias veces al día. Compra cosechas, pesca de las granjas marinas, recursos, materiales y bienes de Orbit, y paga bien por lo que su mundo necesita. De sus bodegas vende lotes raros que quizá no encuentres en el Mercado de la ciudad. Solo se queda un rato.",
  here: (leaves) => `Zahir está en First Light City · se va en ${span(leaves)}`,
  away: (next, at) => `La caravana está más allá de las estrellas · próxima llegada en ${span(next)} (${clock(at)})`,
  banner: (leaves) => `La Caravana Estelar está en la ciudad · quedan ${span(leaves)}`,
  bannerSoon: (next) => `La Caravana Estelar llega en ${span(next)}`,
  visit: "Visitar la caravana",
  showOnMap: "Mostrar en el mapa",
  schedule: "Llegadas de hoy, en tu hora",
  stays: (m) => `Se queda ${m} minutos cada vez.`,
  greeting: ["Paz a tu cosecha, amigo. Mis camellos han cruzado siete cielos por bienes como los tuyos.", "¡Ah, un comerciante de First Light! Muéstrame tu almacén y te mostraré el precio de las estrellas.", "En mi mundo tu trigo es oro y tu acero es canción. Ven, comerciemos."],
  farewell: "Mis faroles están guardados. Hasta que las estrellas vuelvan a girar.",
  buys: "Compra",
  buysHint: "Los bienes que más desea su mundo se pagan mejor. Paga desde la Reserva de AquaTerra.",
  sells: "Vende",
  sellsHint: "Lotes raros de sus bodegas. Solo hasta agotar existencias.",
  wanted: "Muy buscado",
  vsReserve: (pct) => (pct >= 0 ? `+${pct}% frente a la Reserva` : `${pct}% frente a la Reserva`),
  youHave: (u) => `Tienes ${n(u)}`,
  wantsLeft: (u) => `Acepta ${n(u)} más`,
  stockLeft: (u) => `${n(u)} en sus bodegas`,
  soldOut: "Agotado",
  full: "Ya tiene bastante",
  sell: "Vender",
  buy: "Comprar",
  all: "Todo",
  purse: (got, cap) => `En esta visita aún puede pagarte ${tide(Math.max(0, cap - got))} (de ${tide(cap)}).`,
  purseCap: (u) => `Con lo que queda en su bolsa en esta visita, acepta como máximo ${n(u)}.`,
  taxNote: (pct) => `El ${pct}% de cada venta que le haces y un ${pct}% de arancel de importación en cada compra van al Tesoro del Estado.`,
  free: (v) => `Tide libre: ${tide(v)}`,
  signIn: "Inicia sesión para comerciar con el mercader.",
  storehouse: "Tu almacén",
  emptyStore: "Tu almacén está vacío. Primero cosecha un campo o dirige una empresa.",
  deals: "Tus tratos con la caravana",
  noDeals: "Aún no hay tratos.",
  dealSell: (q, g, net) => `Vendido: ${n(q)} de ${g} · recibiste ${tide(net)}`,
  dealBuy: (q, g, cost) => `Comprado: ${n(q)} de ${g} · pagaste ${tide(cost)}`,
  soldToast: (q, g, net, tax) => `Vendido: ${n(q)} de ${g} por ${tide(net)} (impuesto de ${tide(tax)} al Tesoro del Estado)`,
  boughtToast: (q, g, cost, tax) => `Comprado: ${n(q)} de ${g} por ${tide(cost)} + ${tide(tax)} de arancel`,
  traders: (k) => `${n(k)} ${k === 1 ? "residente ha comerciado" : "residentes han comerciado"} con él en esta visita`,
  farm: "Granjas y mercado",
  errors: {
    session: "Vuelve a iniciar sesión.",
    away: "La caravana se ha ido. Vuelve en la próxima llegada.",
    good: "Él no comercia con esto.",
    units: "Revisa el número de unidades.",
    nothing: "No hay suficiente en tu almacén.",
    demand: "En esta visita ya ha comprado todo lo que quería de este bien.",
    purse: "Ya te ha pagado todo lo que puede en esta visita.",
    too_little: "Es muy poco: no llega a un TIDE entero.",
    not_sold: "En esta visita no vende este bien.",
    stock: "Agotado.",
    insufficient: "No tienes suficiente Tide libre (el Tide de bienvenida es solo para terrenos).",
    action: "Algo salió mal.",
    network: "Sin conexión con la caravana. Inténtalo de nuevo.",
  } satisfies Record<CaravanError, string>,
};
