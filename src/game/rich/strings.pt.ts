import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const pt: RichStrings = {
  tide,
  title: "Moradores mais ricos",
  intro:
    "Todos os moradores de AquaTerra World, por patrimônio líquido em Tide. Ao vivo do registro da cidade: nada aqui é estimado.",
  formula: "Patrimônio líquido = TIDE na carteira + terrenos pelo preço pago + dinheiro investido em prédios + transporte comprado (estações, portos, aeroportos, estradas) + depósito bancário − dívida bancária em aberto.",
  rank: "#",
  resident: "Morador",
  worth: "Patrimônio líquido",
  tide_: "TIDE",
  land: "Terreno",
  buildings: "Prédios",
  bank: "Banco",
  unnamed: "Morador sem nome",
  founder: "Fundador",
  plots: (k) => `${n(k)} ${k === 1 ? "lote" : "lotes"}`,
  houses: (k) => `${n(k)} construídos`,
  debt: (v) => `dívida ${tide(v)}`,
  transport: (v, n) => `transporte ${tide(v)} · ${n} ${n === 1 ? "linha" : "linhas"}`,
  deposit: (v) => `depósito ${tide(v)}`,
  total: (k) => `${n(k)} ${k === 1 ? "morador" : "moradores"} com propriedades`,
  updated: (at) => `Atualizado: ${new Date(at).toLocaleString("pt-BR", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Ninguém tem nada ainda. Seja o primeiro.",
  error: "O registro não está respondendo agora. Tente de novo em um minuto.",
  retry: "Tentar de novo",
  join: "Torne-se morador",
  join2: "Cadastre-se com seu e-mail, receba 1,000 TIDE e compre seu primeiro lote.",
  world: "Abrir o mundo",
  back: "Voltar ao mundo",
};
