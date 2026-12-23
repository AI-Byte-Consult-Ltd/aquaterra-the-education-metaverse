import type { StorageError } from "./api";
import type { StorageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const pt: StorageStrings = {
  n,
  tab: "Depósito",
  intro: (free, fee, wh) => `Seu armazém guarda ${n(free)} unidades de graça. Acima disso a cidade cobra aluguel: ${fee} TIDE por dia a cada 1,000 unidades além do espaço. Cada depósito acrescenta ${n(wh)} unidades. Venda, envie ou use na construção o que não precisa.`,
  used: (u, s) => `${n(u)} / ${n(s)} unidades`,
  rent: (r) => (r > 0 ? `Aluguel atual: ${n(r)} TIDE por dia` : "Sem aluguel: cabe tudo"),
  over: (u) => `${n(u)} unidades além do seu espaço`,
  warehouses: (k, max) => `Depósitos: ${k} / ${max}`,
  build: (p) => `Construir um depósito · ${n(p)} TIDE`,
  paid: (t, g) => `Aluguel pago até agora: ${n(t)} TIDE${g > 0 ? ` + produtos no valor de ${g.toFixed(1)} TIDE` : ""}`,
  shortNote: "Quando o TIDE livre não cobre o aluguel, o resto é pago com produtos do seu maior estoque (vão para o armazém do Estado).",
  goods: "No seu armazém",
  empty: "Seu armazém está vazio.",
  signIn: "Entre para ver seu armazém",
  built: "Depósito construído: mais espaço.",
  errors: {
    session: "Entre novamente.",
    limit: "Você já tem o máximo de depósitos.",
    insufficient: "TIDE livre insuficiente.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<StorageError, string>,
};
