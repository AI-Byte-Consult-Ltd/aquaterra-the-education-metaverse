import type { BondError } from "./api";
import type { BondStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const pt: BondStrings = {
  n,
  span,
  title: "Escritórios e títulos",
  short: "Escritórios e títulos",
  intro:
    "Apoie os distritos em que você acredita. Empreste TIDE a um distrito com um título e receba de volta com um cupom, ou abra um escritório lá e ganhe todo dia com a vida do distrito. Quanto mais distritos seus escritórios cobrirem, mais forte será sua rede.",
  tabs: { bonds: "Títulos de distrito", offices: "Escritórios" } as Record<string, string>,
  total: (v) => `${n(v)} TIDE apoiando os distritos`,
  bondsIntro: (unit, max) => `Os títulos são vendidos em múltiplos de ${n(unit)} TIDE, até ${n(max)} TIDE por vez. O dinheiro vai para a Reserva e constrói o distrito; no vencimento você o recebe de volta com o cupom. Sem resgate antecipado.`,
  district: "Distrito",
  amount: "Valor, TIDE",
  term: "Prazo",
  termOpt: (d, r) => `${d} dias · ${r}%`,
  coupon: (v) => `cupom ${n(v)} TIDE`,
  buy: "Comprar título",
  mine: "Seus títulos",
  outstanding: (v, max) => `${n(v)} / ${n(max)} TIDE em títulos`,
  matures: (s) => `vence em ${s}`,
  matured: "vencido",
  repaid: "reembolsado",
  redeem: "Resgatar vencidos",
  coupons: (v) => `Cupons ganhos: ${n(v)} TIDE`,
  backed: "Distritos com mais apoio",
  officesIntro: (price, seats, base, pct, max, net, netMax, cap) => `Um escritório custa ${n(price)} TIDE, um por distrito, ${seats} vagas por distrito. Rende ${n(base)} TIDE por dia mais ${pct}% ao dia dos títulos daquele distrito (até ${n(max)} por dia). Cada distrito extra na sua rede soma +${net}% a todos os seus escritórios (até +${netMax}%). A renda espera por você até ${cap} dias.`,
  myOffices: "Seus escritórios",
  perDay: (v) => `${v.toFixed(2)} TIDE/dia`,
  pending: (v) => `${n(v)} a receber`,
  earned: (v) => `Os escritórios renderam: ${n(v)} TIDE`,
  collect: "Receber",
  seats: (k, max) => `${k}/${max} vagas`,
  open: (p) => `Abrir escritório · ${n(p)}`,
  yours: "Seu escritório",
  full: "Cheio",
  signIn: "Entre para investir",
  toast: {
    bought: "Título comprado. O distrito agradece.",
    redeemed: (k, v) => `${k} ${k === 1 ? "título reembolsado" : "títulos reembolsados"}: ${n(v)} TIDE`,
    opened: "Escritório aberto. Boas-vindas ao distrito!",
    collected: (v) => `${n(v)} TIDE recebidos`,
  },
  errors: {
    session: "Entre novamente.",
    not_found: "Não encontrado.",
    term: "Escolha 7, 14 ou 28 dias.",
    units: "Use um múltiplo de 100 TIDE.",
    limit: "É mais do que você pode ter em títulos.",
    insufficient: "TIDE livre insuficiente.",
    not_ready: "Ainda não há nada pronto.",
    owned: "Você já tem um escritório lá.",
    full: "Todas as vagas desse distrito estão ocupadas.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<BondError, string>,
};
