import type { EstateError } from "./api";
import type { EstateStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const pt: EstateStrings = {
  n,
  title: "Propriedades e níveis",
  short: "Propriedades",
  intro: (pct, max) => `Melhore seus prédios nível a nível. Cada nível soma +${pct}% à renda diária de uma casa ou arranha-céu, até o nível ${max}. Distritos em crescimento também pagam: prédios em uma Vila, uma Cidade ou uma Metrópole rendem mais. Encha seu distrito de casas e empresas e todos ali ganham.`,
  levelName: ["Padrão", "Renovado", "Conforto", "Premium", "Luxo", "Icônico"],
  districtName: ["Fronteira", "Povoado", "Vila", "Cidade", "Metrópole"],
  kind: { cottage: "Casa", tower: "Arranha-céu" } as Record<string, string>,
  floors: (f) => `${f} andares`,
  perDay: (v) => `${v.toFixed(1)} TIDE por dia`,
  base: (v) => `base ${n(v)}`,
  districtBonus: (name: string, b: number) => (b > 0 ? `${name} +${b}%` : name),
  pending: (v) => `${n(v)} TIDE a receber`,
  up: (p) => `Subir de nível · ${n(p)} TIDE`,
  mats: (need, have, depot) => `+ ${n(need)} materiais de construção${have > 0 ? ` (você tem ${n(have)})` : ""}${depot && need > have ? `, o resto do Depósito a ${depot.toFixed(2)} cada` : ""}`,
  max: "Nível máximo",
  notReady: "Ainda em construção",
  none: "Você ainda não tem prédios prontos. Primeiro construa uma casa ou um arranha-céu no seu lote.",
  districts: "Distritos que pagam bônus",
  noDistricts: "Nenhum distrito é Vila ainda. Casas e empresas fazem um distrito crescer.",
  bonusTable: (t, c, m) => `Vila +${t}% · Cidade +${c}% · Metrópole +${m}%`,
  score: (s) => `pontos ${n(s)}`,
  signIn: "Entre para ver suas propriedades",
  toast: { up: (l) => `Agora é ${l}!` },
  errors: {
    session: "Entre novamente.",
    not_owner: "Esse lote não é seu.",
    no_building: "Não há nenhum prédio ali.",
    building: "Espere até ficar pronto.",
    max_level: "Já está no nível máximo.",
    insufficient: "TIDE livre insuficiente.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<EstateError, string>,
};
