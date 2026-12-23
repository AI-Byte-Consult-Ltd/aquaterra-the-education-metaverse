import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const es: BondStrings = {
  n,
  span,
  title: "Oficinas y bonos",
  short: "Oficinas y bonos",
  intro:
    "Apoya los distritos en los que crees. Presta TIDE a un distrito con un bono y recupéralo con un cupón, o abre allí una oficina y gana cada día con la vida del distrito. Cuantos más distritos cubran tus oficinas, más fuerte será tu red.",
  tabs: { bonds: "Bonos de distrito", offices: "Oficinas" } as Record<string, string>,
  total: (v) => `${n(v)} TIDE apoyan a los distritos`,
  bondsIntro: (unit, max) => `Los bonos se compran en múltiplos de ${n(unit)} TIDE, hasta ${n(max)} TIDE a la vez. El dinero va a la Reserva y construye el distrito; al vencer lo recuperas con el cupón. Sin reembolso anticipado.`,
  district: "Distrito",
  amount: "Importe, TIDE",
  term: "Plazo",
  termOpt: (d, r) => `${d} días · ${r}%`,
  coupon: (v) => `cupón ${n(v)} TIDE`,
  buy: "Comprar bono",
  mine: "Tus bonos",
  outstanding: (v, max) => `${n(v)} / ${n(max)} TIDE en bonos`,
  matures: (s) => `vence en ${s}`,
  matured: "vencido",
  repaid: "reembolsado",
  redeem: "Cobrar los vencidos",
  coupons: (v) => `Cupones ganados: ${n(v)} TIDE`,
  backed: "Los distritos con más apoyo",
  officesIntro: (price, seats, base, pct, max, net, netMax, cap) => `Una oficina cuesta ${n(price)} TIDE, una por distrito, ${seats} plazas por distrito. Gana ${n(base)} TIDE al día más un ${pct}% diario de los bonos de ese distrito (hasta ${n(max)} al día). Cada distrito adicional en tu red suma +${net}% a todas tus oficinas (hasta +${netMax}%). Los ingresos te esperan hasta ${cap} días.`,
  myOffices: "Tus oficinas",
  perDay: (v) => `${v.toFixed(2)} TIDE/día`,
  pending: (v) => `${n(v)} por cobrar`,
  earned: (v) => `Las oficinas ganaron: ${n(v)} TIDE`,
  collect: "Cobrar",
  seats: (k, max) => `${k}/${max} plazas`,
  open: (p) => `Abrir oficina · ${n(p)}`,
  yours: "Tu oficina",
  full: "Completo",
  signIn: "Inicia sesión para invertir",
  toast: {
    bought: "Bono comprado. El distrito te lo agradece.",
    redeemed: (k, v) => `${k} ${k === 1 ? "bono reembolsado" : "bonos reembolsados"}: ${n(v)} TIDE`,
    opened: "Oficina abierta. ¡Te damos la bienvenida al distrito!",
    collected: (v) => `Cobrados ${n(v)} TIDE`,
  },
  errors: {
    session: "Vuelve a iniciar sesión.",
    not_found: "No encontrado.",
    term: "Elige 7, 14 o 28 días.",
    units: "Usa un múltiplo de 100 TIDE.",
    limit: "Es más de lo que puedes tener en bonos.",
    insufficient: "No tienes suficiente TIDE libre.",
    not_ready: "Todavía no hay nada listo.",
    owned: "Ya tienes una oficina ahí.",
    full: "Todas las plazas de ese distrito están ocupadas.",
    treasury_empty: "La Reserva está vacía en este momento.",
    action: "No ha funcionado.",
    network: "Sin conexión con la ciudad. Inténtalo de nuevo.",
  } as Record<BondError, string>,
};
